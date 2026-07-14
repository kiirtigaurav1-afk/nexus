"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthSession, UserRole, NicheId } from "@nexus/types";

interface AuthState extends Partial<AuthSession> {
  isHydrated: boolean;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isHydrated: false,

      setSession: (session) => set({ ...session }),

      clearSession: () =>
        set({
          userId: undefined,
          email: undefined,
          role: undefined,
          firstName: undefined,
          lastName: undefined,
          tenantId: undefined,
          nicheId: undefined,
          accessToken: undefined,
          refreshToken: undefined,
        }),

      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: "nexus-auth",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? localStorage : ({} as Storage)
      ),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const useIsAuthenticated = () =>
  useAuthStore((s) => Boolean(s.accessToken));

export const useRole = () => useAuthStore((s) => s.role as UserRole | undefined);

export const useNicheId = () => useAuthStore((s) => s.nicheId as NicheId | undefined);

export const useIsSuperAdmin = () =>
  useAuthStore((s) => s.role === "SUPER_ADMIN");