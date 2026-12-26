"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import { DEMO_MEMBER, type DemoMember } from "@/lib/mock-data";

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
    if (event.key === STORAGE_KEY) {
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
  login: (identifier?: string) => void;
  logout: () => void;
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
      if (parsed?.id) {
        user = parsed;
      }
    } catch {
      user = null;
    }
  }

  const login = (identifier?: string) => {
    const trimmed = identifier?.trim();
    const sessionUser: DemoMember = trimmed
      ? {
          ...DEMO_MEMBER,
          email: trimmed.includes("@") ? trimmed : DEMO_MEMBER.email,
          phone: !trimmed.includes("@") ? trimmed : DEMO_MEMBER.phone,
        }
      : DEMO_MEMBER;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignore storage access issues
    }
    emitChange();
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
    <AuthContext.Provider value={{ user, isHydrated, login, logout }}>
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
