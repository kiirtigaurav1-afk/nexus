import bcrypt from "bcryptjs";
import { User } from "../../database/models/user.model";
import { Tenant } from "../../database/models/tenant.model";
import { Role } from "../../database/models/role.model";
import { Loan } from "../../database/models/loan.model";
import { Draw } from "../../database/models/draw.model";
import { Appointment } from "../../database/models/appointment.model";

const DEMO_PASSWORD = "Demo@1234";

// 35 realistic dummy users for pagination/sort/search testing
const DUMMY_USERS = [
  // Admins, Lenders & Borrowers
  { firstName: "Demo",      lastName: "Admin",     role: "ADMIN",   isActive: true  },
  { firstName: "Demo",      lastName: "Client",    role: "CLIENT",  isActive: true  },
  { firstName: "Sarah",     lastName: "Mitchell",  role: "LENDER",  isActive: true  },
  { firstName: "James",     lastName: "Thornton",  role: "ADMIN",   isActive: true  },
  // Clients — active
  { firstName: "Emily",     lastName: "Carter",    role: "CLIENT",  isActive: true  },
  { firstName: "Marcus",    lastName: "Williams",  role: "CLIENT",  isActive: true  },
  { firstName: "Priya",     lastName: "Patel",     role: "CLIENT",  isActive: true  },
  { firstName: "Noah",      lastName: "Robinson",  role: "CLIENT",  isActive: true  },
  { firstName: "Olivia",    lastName: "Bennett",   role: "CLIENT",  isActive: true  },
  { firstName: "Ethan",     lastName: "Hughes",    role: "CLIENT",  isActive: true  },
  { firstName: "Ava",       lastName: "Foster",    role: "CLIENT",  isActive: true  },
  { firstName: "Liam",      lastName: "Walker",    role: "CLIENT",  isActive: true  },
  { firstName: "Sophia",    lastName: "Adams",     role: "CLIENT",  isActive: true  },
  { firstName: "Benjamin",  lastName: "Scott",     role: "CLIENT",  isActive: true  },
  { firstName: "Charlotte", lastName: "Lee",       role: "CLIENT",  isActive: true  },
  { firstName: "William",   lastName: "Harris",    role: "CLIENT",  isActive: true  },
  { firstName: "Amelia",    lastName: "Clark",     role: "CLIENT",  isActive: false },
  { firstName: "Lucas",     lastName: "Lewis",     role: "CLIENT",  isActive: true  },
  { firstName: "Mia",       lastName: "Young",     role: "CLIENT",  isActive: true  },
  { firstName: "Henry",     lastName: "King",      role: "CLIENT",  isActive: false },
  { firstName: "Harper",    lastName: "Wright",    role: "CLIENT",  isActive: true  },
  { firstName: "Alexander", lastName: "Lopez",     role: "CLIENT",  isActive: true  },
  { firstName: "Evelyn",    lastName: "Hill",      role: "CLIENT",  isActive: true  },
  { firstName: "Daniel",    lastName: "Green",     role: "CLIENT",  isActive: false },
  { firstName: "Abigail",   lastName: "Baker",     role: "LENDER",  isActive: true  },
  { firstName: "Matthew",   lastName: "Nelson",    role: "CLIENT",  isActive: true  },
  { firstName: "Ella",      lastName: "Carter",    role: "CLIENT",  isActive: true  },
  { firstName: "Jackson",   lastName: "Mitchell",  role: "CLIENT",  isActive: true  },
  { firstName: "Scarlett",  lastName: "Perez",     role: "CLIENT",  isActive: false },
  { firstName: "Sebastian", lastName: "Roberts",   role: "CLIENT",  isActive: true  },
  { firstName: "Grace",     lastName: "Turner",    role: "CLIENT",  isActive: true  },
  { firstName: "David",     lastName: "Phillips",  role: "CLIENT",  isActive: true  },
  { firstName: "Chloe",     lastName: "Campbell",  role: "CLIENT",  isActive: true  },
  { firstName: "Joseph",    lastName: "Parker",    role: "CLIENT",  isActive: true  },
  { firstName: "Riley",     lastName: "Evans",     role: "CLIENT",  isActive: true  },
];

class SeedService {
  async seedDemo(nicheId = "fintech") {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

    const tenant = await Tenant.findOneAndUpdate(
      { slug: `demo-${nicheId}` },
      {
        $setOnInsert: {
          name: `Demo ${nicheId}`,
          nicheId,
          slug: `demo-${nicheId}`,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );

    for (const name of ["ADMIN", "LENDER", "CLIENT"]) {
      await Role.findOneAndUpdate(
        { name, nicheId, tenantId: tenant.id },
        {
          $setOnInsert: {
            name,
            displayName: name,
            nicheId,
            tenantId: tenant.id,
            permissions: [],
          },
        },
        { upsert: true }
      );
    }

    // Seed all users, spreading createdAt across the last 90 days so sort is meaningful
    const now = Date.now();
    const ninetyDays = 90 * 24 * 60 * 60 * 1000;

    const accounts = await Promise.all(
      DUMMY_USERS.map(async (u, i) => {
        const slug = `${u.firstName.toLowerCase()}.${u.lastName.toLowerCase()}${i > 1 ? `.${i}` : ""}`;
        const email = `${slug}@demo-${nicheId}.com`;

        // Spread createdAt evenly across the last 90 days (oldest first)
        const createdAt = new Date(now - ninetyDays + (i / DUMMY_USERS.length) * ninetyDays);

        // ~70% of active users have a recent login
        const lastLoginAt =
          u.isActive && i % 3 !== 0
            ? new Date(createdAt.getTime() + Math.random() * (now - createdAt.getTime()))
            : undefined;

        await User.findOneAndUpdate(
          { email },
          {
            $setOnInsert: {
              email,
              passwordHash: hash,
              firstName:    u.firstName,
              lastName:     u.lastName,
              tenantId:     tenant.id,
              nicheId,
              isActive:     u.isActive,
              ...(lastLoginAt && { lastLoginAt }),
              createdAt,
              updatedAt:    createdAt,
            },
            // Always update roles so re-seeding picks up role changes
            $set: { roles: [u.role] },
          },
          // timestamps: false so Mongoose doesn't overwrite our explicit dates
          { upsert: true, timestamps: false } as any
        );

        return {
          email,
          password: DEMO_PASSWORD,
          role:     u.role,
          name:     `${u.firstName} ${u.lastName}`,
        };
      })
    );

    return {
      accounts,
      total:     DUMMY_USERS.length,
      seededAt:  new Date().toISOString(),
      niche:     nicheId,
    };
  }

  async seedFintechData(nicheId = "fintech") {
    // Ensure users exist first
    await this.seedDemo(nicheId);

    const tenant   = await Tenant.findOne({ slug: `demo-${nicheId}` });
    const borrower = await User.findOne({ email: `demo.client@demo-${nicheId}.com` });
    if (!tenant || !borrower) throw new Error("Demo tenant/borrower not found — run seedDemo first");

    // Wipe existing demo loans + their draws (fresh state on every seed)
    const existing = await Loan.find({ tenantId: String(tenant._id) }).lean();
    await Draw.deleteMany({ loanId: { $in: existing.map(l => String(l._id)) } });
    await Loan.deleteMany({ tenantId: String(tenant._id) });

    const tenantId   = String(tenant._id);
    const borrowerId = String(borrower._id);
    const now        = new Date();
    const daysAgo    = (n: number) => new Date(now.getTime() - n * 864e5);

    // Demo loan templates
    const LOANS = [
      {
        purpose: "Apex Roofing LLC — Equipment Purchase",
        amount: 85000, interestRate: 9.5, termMonths: 18,
        status: "FUNDED", approvedAt: daysAgo(60), fundedAt: daysAgo(45), createdAt: daysAgo(75),
        draws: [
          { amount: 45000, status: "FUNDED",   requestedAt: daysAgo(44), approvedAt: daysAgo(43), fundedAt: daysAgo(42) },
          { amount: 25000, status: "APPROVED",  requestedAt: daysAgo(15), approvedAt: daysAgo(14) },
          { amount: 15000, status: "PENDING",   requestedAt: daysAgo(3) },
        ],
      },
      {
        purpose: "Nova Cleaning Co. — Fleet Expansion",
        amount: 45000, interestRate: 8.0, termMonths: 12,
        status: "FUNDED", approvedAt: daysAgo(50), fundedAt: daysAgo(40), createdAt: daysAgo(60),
        draws: [
          { amount: 22500, status: "FUNDED",  requestedAt: daysAgo(39), approvedAt: daysAgo(38), fundedAt: daysAgo(37) },
          { amount: 15000, status: "PENDING", requestedAt: daysAgo(5) },
        ],
      },
      {
        purpose: "Greenfield Nursery — Irrigation System",
        amount: 30000, interestRate: 10.0, termMonths: 12,
        status: "FUNDED", approvedAt: daysAgo(43), fundedAt: daysAgo(42), createdAt: daysAgo(50),
        draws: [
          { amount: 30000, status: "FUNDED", requestedAt: daysAgo(41), approvedAt: daysAgo(40), fundedAt: daysAgo(39) },
        ],
      },
      {
        purpose: "Summit Retail Group — Store Renovation",
        amount: 70000, interestRate: 8.5, termMonths: 24,
        status: "APPROVED", approvedAt: daysAgo(10), createdAt: daysAgo(20),
        draws: [],
      },
      {
        purpose: "Blue Star Logistics — Warehouse Fit-Out",
        amount: 120000, interestRate: 9.0, termMonths: 24,
        status: "PENDING", createdAt: daysAgo(8),
        draws: [],
      },
      {
        purpose: "Harbor Light Cafe — Kitchen Upgrade",
        amount: 18000, interestRate: 10.5, termMonths: 6,
        status: "FUNDED", approvedAt: daysAgo(180), fundedAt: daysAgo(175), closedAt: daysAgo(10), createdAt: daysAgo(190),
        draws: [
          { amount: 18000, status: "FUNDED", requestedAt: daysAgo(174), approvedAt: daysAgo(173), fundedAt: daysAgo(172) },
        ],
      },
      {
        purpose: "River Valley Farms — Cold Storage",
        amount: 55000, interestRate: 9.25, termMonths: 18,
        status: "PENDING", createdAt: daysAgo(3),
        draws: [],
      },
      {
        purpose: "City Motors LLC — Showroom Expansion",
        amount: 95000, interestRate: 8.75, termMonths: 24,
        status: "REJECTED", createdAt: daysAgo(30),
        draws: [],
      },
    ];

    let loanCount = 0;
    let drawCount = 0;

    for (const tpl of LOANS) {
      const loan = await Loan.create({
        tenantId,
        borrowerUserId: borrowerId,
        amount:       tpl.amount,
        purpose:      tpl.purpose,
        status:       tpl.status,
        interestRate: tpl.interestRate,
        termMonths:   tpl.termMonths,
        ...(tpl.approvedAt && { approvedAt: tpl.approvedAt }),
        ...(tpl.fundedAt   && { fundedAt:   tpl.fundedAt   }),
        ...(tpl.closedAt   && { closedAt:   tpl.closedAt   }),
        createdAt: tpl.createdAt,
        updatedAt: tpl.createdAt,
      });
      loanCount++;

      for (const d of tpl.draws) {
        await Draw.create({
          tenantId,
          loanId:      String(loan._id),
          amount:      d.amount,
          status:      d.status,
          requestedAt: d.requestedAt,
          ...(d.approvedAt && { approvedAt: d.approvedAt }),
          ...(d.fundedAt   && { fundedAt:   d.fundedAt   }),
        });
        drawCount++;
      }
    }

    return {
      loans:    loanCount,
      draws:    drawCount,
      seededAt: now.toISOString(),
      niche:    nicheId,
    };
  }

  async seedHealthData(nicheId = "health") {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const now  = new Date();
    const daysAgo = (n: number) => new Date(now.getTime() - n * 864e5);
    const daysAhead = (n: number) => new Date(now.getTime() + n * 864e5);

    // Upsert tenant
    const tenant = await Tenant.findOneAndUpdate(
      { slug: `demo-${nicheId}` },
      { $setOnInsert: { name: "Green Valley Medical Center", nicheId, slug: `demo-${nicheId}`, isActive: true } },
      { upsert: true, new: true }
    );
    const tenantId = String(tenant._id);

    // Upsert roles for health niche
    for (const name of ["ADMIN", "PRACTITIONER", "CLINIC_ADMIN", "CLIENT"]) {
      await Role.findOneAndUpdate(
        { name, nicheId, tenantId },
        { $setOnInsert: { name, displayName: name, nicheId, tenantId, permissions: [] } },
        { upsert: true }
      );
    }

    // Core demo users
    const HEALTH_USERS = [
      { firstName: "Demo",    lastName: "Admin",        role: "ADMIN",        specialty: null },
      { firstName: "Demo",    lastName: "Patient",      role: "CLIENT",       specialty: null },
      { firstName: "Demo",    lastName: "Practitioner", role: "PRACTITIONER", specialty: "General Practice" },
      { firstName: "Demo",    lastName: "ClinicAdmin",  role: "CLINIC_ADMIN", specialty: null },
      // More practitioners
      { firstName: "Sarah",   lastName: "Chen",         role: "PRACTITIONER", specialty: "Cardiology" },
      { firstName: "Michael", lastName: "Rodriguez",    role: "PRACTITIONER", specialty: "Internal Medicine" },
      { firstName: "James",   lastName: "Park",         role: "PRACTITIONER", specialty: "Orthopedics" },
      { firstName: "Rachel",  lastName: "Torres",       role: "PRACTITIONER", specialty: "Pediatrics" },
      // Patients
      { firstName: "Emily",   lastName: "Carter",       role: "CLIENT",       specialty: null },
      { firstName: "Marcus",  lastName: "Williams",     role: "CLIENT",       specialty: null },
      { firstName: "Priya",   lastName: "Patel",        role: "CLIENT",       specialty: null },
      { firstName: "Noah",    lastName: "Robinson",     role: "CLIENT",       specialty: null },
      { firstName: "Olivia",  lastName: "Bennett",      role: "CLIENT",       specialty: null },
      { firstName: "Ethan",   lastName: "Hughes",       role: "CLIENT",       specialty: null },
      { firstName: "Ava",     lastName: "Foster",       role: "CLIENT",       specialty: null },
      { firstName: "Liam",    lastName: "Walker",       role: "CLINIC_ADMIN", specialty: null },
    ];

    const upsertedUsers: Record<string, string> = {};
    for (let i = 0; i < HEALTH_USERS.length; i++) {
      const u = HEALTH_USERS[i]!;
      const slug  = `${u.firstName.toLowerCase()}.${u.lastName.toLowerCase()}${i > 3 ? `.${i}` : ""}`;
      const email = `${slug}@demo-${nicheId}.com`;
      const user  = await User.findOneAndUpdate(
        { email },
        {
          $setOnInsert: { email, passwordHash: hash, firstName: u.firstName, lastName: u.lastName, tenantId, nicheId, isActive: true },
          $set: { roles: [u.role] },
        },
        { upsert: true, new: true }
      );
      if (user) upsertedUsers[`${u.firstName}_${u.lastName}`] = String(user._id);
    }

    const patientId      = upsertedUsers["Demo_Patient"];
    const practId        = upsertedUsers["Demo_Practitioner"];
    const sarahId        = upsertedUsers["Sarah_Chen"];
    const michaelId      = upsertedUsers["Michael_Rodriguez"];
    const jamesId        = upsertedUsers["James_Park"];

    // Wipe & re-seed appointments
    await Appointment.deleteMany({ tenantId });

    const APPOINTMENTS = [
      // Demo patient's appointments (linked to demo practitioner)
      { patientId, practitionerId: practId,   type: "CONSULTATION", status: "CONFIRMED",  scheduledAt: daysAhead(2),  durationMin: 30, reasonForVisit: "Annual physical", isVirtual: false, consultationFee: 150, createdAt: daysAgo(5) },
      { patientId, practitionerId: sarahId,   type: "FOLLOW_UP",    status: "SCHEDULED",  scheduledAt: daysAhead(7),  durationMin: 20, reasonForVisit: "Cardiac follow-up", isVirtual: true,  consultationFee: 120, createdAt: daysAgo(3) },
      { patientId, practitionerId: practId,   type: "CHECKUP",      status: "COMPLETED",  scheduledAt: daysAgo(30),   durationMin: 45, reasonForVisit: "Annual checkup",   isVirtual: false, consultationFee: 200, diagnosis: "Healthy — no concerns", createdAt: daysAgo(35) },
      { patientId, practitionerId: michaelId, type: "CONSULTATION", status: "COMPLETED",  scheduledAt: daysAgo(60),   durationMin: 30, reasonForVisit: "Blood pressure",   isVirtual: false, consultationFee: 150, diagnosis: "Hypertension Stage 1", createdAt: daysAgo(65) },
      { patientId, practitionerId: jamesId,   type: "PROCEDURE",    status: "CANCELLED",  scheduledAt: daysAgo(10),   durationMin: 60, reasonForVisit: "Knee pain",        isVirtual: false, consultationFee: 350, createdAt: daysAgo(15) },
      // More clinic appointments (other patients)
      { patientId: upsertedUsers["Emily_Carter"],   practitionerId: sarahId,   type: "CHECKUP",      status: "CONFIRMED",  scheduledAt: daysAhead(1),  durationMin: 30, reasonForVisit: "Routine checkup",   isVirtual: false, consultationFee: 150, createdAt: daysAgo(2) },
      { patientId: upsertedUsers["Marcus_Williams"], practitionerId: michaelId, type: "CONSULTATION", status: "SCHEDULED",  scheduledAt: daysAhead(3),  durationMin: 30, reasonForVisit: "Diabetes review",   isVirtual: false, consultationFee: 160, createdAt: daysAgo(1) },
      { patientId: upsertedUsers["Priya_Patel"],    practitionerId: jamesId,   type: "FOLLOW_UP",    status: "COMPLETED",  scheduledAt: daysAgo(7),    durationMin: 20, reasonForVisit: "Post-surgery",      isVirtual: false, consultationFee: 200, diagnosis: "Recovery on track", createdAt: daysAgo(10) },
      { patientId: upsertedUsers["Noah_Robinson"],  practitionerId: sarahId,   type: "CONSULTATION", status: "NO_SHOW",    scheduledAt: daysAgo(5),    durationMin: 30, reasonForVisit: "Chest pain",        isVirtual: false, consultationFee: 150, createdAt: daysAgo(8) },
      { patientId: upsertedUsers["Olivia_Bennett"], practitionerId: michaelId, type: "PROCEDURE",    status: "COMPLETED",  scheduledAt: daysAgo(20),   durationMin: 60, reasonForVisit: "Biopsy",            isVirtual: false, consultationFee: 400, diagnosis: "Benign — no malignancy", createdAt: daysAgo(25) },
      { patientId: upsertedUsers["Ethan_Hughes"],   practitionerId: practId,   type: "CHECKUP",      status: "SCHEDULED",  scheduledAt: daysAhead(5),  durationMin: 30, reasonForVisit: "Annual physical",   isVirtual: true,  consultationFee: 120, createdAt: daysAgo(1) },
      { patientId: upsertedUsers["Ava_Foster"],     practitionerId: jamesId,   type: "FOLLOW_UP",    status: "CONFIRMED",  scheduledAt: daysAhead(4),  durationMin: 20, reasonForVisit: "Shoulder follow-up", isVirtual: false, consultationFee: 180, createdAt: daysAgo(2) },
    ];

    let apptCount = 0;
    for (const a of APPOINTMENTS) {
      if (!a.patientId || !a.practitionerId) continue;
      await Appointment.create({ ...a, tenantId, updatedAt: a.createdAt });
      apptCount++;
    }

    return { appointments: apptCount, users: HEALTH_USERS.length, seededAt: now.toISOString(), niche: nicheId };
  }
}

export const seedService = new SeedService();