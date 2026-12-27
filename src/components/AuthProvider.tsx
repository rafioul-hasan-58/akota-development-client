"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import { DEMO_ADMIN, DEMO_MEMBER, type DemoMember } from "@/lib/mock-data";

import { validProfile, type ProfileUpdates } from "@/lib/profile";
export type { ProfileUpdates } from "@/lib/profile";

const STORAGE_KEY = "akota_member_session_v1";
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getClientSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function getHydratedClientSnapshot(): boolean {
  return true;
}

function getHydratedServerSnapshot(): boolean {
  return false;
}

const emptySubscribe = () => () => {};



interface AuthContextValue {
  user: DemoMember | null;
  isHydrated: boolean;
  login: (identifier?: string) => boolean;
  logout: () => void;
  updateProfile: (updates: ProfileUpdates) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const rawSession = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getHydratedClientSnapshot,
    getHydratedServerSnapshot
  );

  let user: DemoMember | null = null;
  if (rawSession) {
    try {
      const parsed = JSON.parse(rawSession) as DemoMember;
      if (parsed?.id && typeof parsed.name === "string" && typeof parsed.email === "string") {
        // Older demo sessions predate the explicit account role.
        user = { ...DEMO_MEMBER, ...parsed, mobileNumber: parsed.mobileNumber === undefined ? parsed.phone : parsed.mobileNumber, nomineeName: parsed.nomineeName === undefined ? parsed.nominee : parsed.nomineeName, purchasedShareCount: parsed.purchasedShareCount === undefined ? parsed.shares : parsed.purchasedShareCount, monthlyInstallmentAmountPaisa: parsed.monthlyInstallmentAmountPaisa === undefined ? Math.round(parsed.monthlyInstallment * 100) : parsed.monthlyInstallmentAmountPaisa, membershipNumber: parsed.membershipNumber === undefined ? parsed.id : parsed.membershipNumber, accountRole: parsed.accountRole === "admin" ? "admin" : "user" };
      }
    } catch {
      user = null;
    }
  }

  const login = (identifier?: string) => {
    const trimmed = identifier?.trim();
    // Demo account lookup only; production must obtain the role from the authenticated server session.
    const account = trimmed?.toLowerCase() === DEMO_ADMIN.email ? DEMO_ADMIN : DEMO_MEMBER;
    const sessionUser: DemoMember = trimmed
      ? {
          ...account,
          email: trimmed.includes("@") ? trimmed : account.email,
          phone: !trimmed.includes("@") ? trimmed : account.phone,
          mobileNumber: !trimmed.includes("@") ? trimmed : account.mobileNumber,
        }
      : account;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
    } catch {
      return false;
    }
    emitChange();
    return true;
  };

  const updateProfile = (updates: ProfileUpdates) => {
    if (!user) return false;
    if (!validProfile(updates)) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...user, ...updates,
        name: updates.name.trim(), email: updates.email.trim(),
        phone: updates.mobileNumber ?? "", nominee: updates.nomineeName ?? "",
        shares: updates.purchasedShareCount ?? 0,
        monthlyInstallment: (updates.monthlyInstallmentAmountPaisa ?? 0) / 100,
        updatedAt: new Date().toISOString(),
      }));
    } catch {
      return false;
    }
    emitChange();
    return true;
  };

  const logout = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access issues
    }
    emitChange();
  };

  return (
    <AuthContext.Provider value={{ user, isHydrated, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
