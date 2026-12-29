"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError, authApi, errorMessage, type AdminUpdate, type UserProfile } from "@/lib/api";

export type SessionUser = UserProfile & { accountRole: "user" | "admin" };
const asSession = (profile: UserProfile): SessionUser => ({ ...profile, accountRole: ["ADMIN", "SUPER_ADMIN"].includes(profile.role) ? "admin" : "user" });
interface AuthContextValue {
  user: SessionUser | null;
  isHydrated: boolean;
  sessionError: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
  reloadProfile: () => Promise<void>;
  updateProfile: (updates: AdminUpdate) => Promise<string>;
}
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isHydrated, setHydrated] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const version = useRef(0);
  const clearSession = useCallback(() => { version.current++; setUser(null); setSessionError(""); setHydrated(true); }, []);
  const reloadProfile = useCallback(async () => {
    const request = ++version.current;
    try {
      const result = await authApi.me();
      if (request === version.current) { setUser(asSession(result.data)); setSessionError(""); }
    } catch (error) {
      if (request === version.current) {
        if (error instanceof ApiError && error.status === 401) setUser(null);
        else setSessionError(errorMessage(error));
      }
    } finally { if (request === version.current) setHydrated(true); }
  }, []);
  useEffect(() => {
    // Discard former demo sessions; real profiles and credentials are never stored here.
    try { localStorage.removeItem("akota_member_session_v1"); } catch {}
    window.addEventListener("akota:session-expired", clearSession);
    const invalidatePending = () => { version.current++; };
    const initialLoad = setTimeout(() => { void reloadProfile(); }, 0);
    const onFocus = () => { void reloadProfile(); };
    window.addEventListener("focus", onFocus);
    return () => { clearTimeout(initialLoad); invalidatePending(); window.removeEventListener("akota:session-expired", clearSession); window.removeEventListener("focus", onFocus); };
  }, [clearSession, reloadProfile]);
  async function login(email: string, password: string) {
    const request = ++version.current;
    await authApi.login(email, password);
    const result = await authApi.me();
    if (request === version.current) { setUser(asSession(result.data)); setSessionError(""); setHydrated(true); }
  }
  async function logout() {
    try { await authApi.logout(); }
    catch (error) { if (!(error instanceof ApiError && error.status === 401)) throw error; }
    clearSession();
  }
  async function updateProfile(updates: AdminUpdate) {
    const adminFields = ["shares"].some(key => Object.hasOwn(updates, key));
    if (adminFields && !["ADMIN", "SUPER_ADMIN"].includes(user?.role ?? "")) throw new ApiError("Only admins can update shares.", 403);
    const result = adminFields && user ? await authApi.updateMember(user.id, updates) : await authApi.updateProfile(updates);
    setUser(asSession(result.data));
    return result.message || "প্রোফাইল হালনাগাদ হয়েছে।";
  }
  return <AuthContext.Provider value={{ user, isHydrated, sessionError, login, logout, clearSession, reloadProfile, updateProfile }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be inside AuthProvider");
  return context;
}
