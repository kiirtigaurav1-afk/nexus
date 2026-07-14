import { FilterQuery, SortOrder, Types } from "mongoose";

// ─── Shared types ─────────────────────────────────────────────────────────────

export interface PaginateOptions {
  limit?: number;
  cursor?: string | null;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
  searchFields?: string[];
  baseFilter?: FilterQuery<any>;
}

export interface PaginationMeta {
  hasMore: boolean;
  nextCursor: string | null;
  total: number;
}

export interface PaginateResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

// ─── Cursor codec ─────────────────────────────────────────────────────────────

interface CursorPayload {
  id: string;
  val?: unknown; // sort field value for compound cursor
}

function encode(p: CursorPayload): string {
  return Buffer.from(JSON.stringify(p)).toString("base64url");
}

function decode(cursor: string): CursorPayload | null {
  try {
    return JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

// ─── paginate() ───────────────────────────────────────────────────────────────
//
// Usage:
//   const result = await paginate<IUser>(User, {
//     baseFilter: { tenantId },
//     search, searchFields: ["email", "firstName", "lastName"],
//     sortBy, sortOrder, cursor, limit,
//   }, "-passwordHash");
//
// Returns { data: T[], pagination: { hasMore, nextCursor, total } }
// Include `pagination` in the API response alongside `data`.

export async function paginate<T>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: any,
  options: PaginateOptions,
  select?: string,
): Promise<PaginateResult<T>> {
  const {
    limit = 20,
    cursor,
    sortBy = "createdAt",
    sortOrder = "desc",
    search,
    searchFields = [],
    baseFilter = {},
  } = options;

  const safeLimit = Math.min(Math.max(1, limit), 100);
  const dir: SortOrder = sortOrder === "asc" ? 1 : -1;
  const op = sortOrder === "asc" ? "$gt" : "$lt";

  // ── Search filter ──
  const searchFilter: FilterQuery<any> =
    search?.trim() && searchFields.length
      ? { $or: searchFields.map((f) => ({ [f]: { $regex: search.trim(), $options: "i" } })) }
      : {};

  // ── Cursor filter ──
  let cursorFilter: FilterQuery<any> = {};
  if (cursor) {
    const decoded = decode(cursor);
    if (decoded) {
      const { id, val } = decoded;

      // Cast _id string back to ObjectId for correct BSON comparison
      const oid = new Types.ObjectId(id);

      if (sortBy === "_id" || val === undefined) {
        cursorFilter = { _id: { [op]: oid } };
      } else {
        // Cast ISO date strings back to Date so MongoDB does proper Date comparison
        const typedVal =
          typeof val === "string" && /^\d{4}-\d{2}-\d{2}T/.test(val)
            ? new Date(val)
            : val;

        cursorFilter = {
          $or: [
            { [sortBy]: { [op]: typedVal } },
            { [sortBy]: typedVal, _id: { [op]: oid } },
          ],
        };
      }
    }
  }

  const filter: FilterQuery<any> = { ...baseFilter, ...searchFilter, ...cursorFilter };

  // ── Sort spec: always tie-break on _id ──
  const sortSpec: Record<string, SortOrder> =
    sortBy !== "_id" ? { [sortBy]: dir, _id: dir } : { _id: dir };

  // ── Parallel fetch + count ──
  const selectArg = select ?? "";
  const [rawDocs, total] = await Promise.all([
    model
      .find(filter)
      .select(selectArg)
      .sort(sortSpec)
      .limit(safeLimit + 1)
      .lean() as Promise<any[]>,
    model.countDocuments({ ...baseFilter, ...searchFilter }),
  ]);

  const hasMore = rawDocs.length > safeLimit;
  if (hasMore) rawDocs.pop();

  // ── Build next cursor from last document ──
  let nextCursor: string | null = null;
  if (hasMore && rawDocs.length > 0) {
    const last = rawDocs[rawDocs.length - 1];
    nextCursor = encode({
      id: String(last._id),
      val: sortBy !== "_id" ? last[sortBy] : undefined,
    });
  }

  return {
    data: rawDocs as T[],
    pagination: { hasMore, nextCursor, total },
  };
}