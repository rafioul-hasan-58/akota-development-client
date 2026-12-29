import type { ProfileUpdates } from "./profile";

export type UserProfile = ProfileUpdates & { id: string; role: "USER" | "ADMIN" | "SUPER_ADMIN"; createdAt: string; updatedAt: string };
export type PersonalUpdate = Partial<Omit<ProfileUpdates, "email" | "membershipNumber" | "purchasedShareCount" | "monthlyInstallmentAmount">>;
export type AdminUpdate = PersonalUpdate & Partial<Pick<ProfileUpdates, "membershipNumber" | "purchasedShareCount" | "monthlyInstallmentAmount">>;
export type ApiResponse<T> = { success: boolean; message?: string; data: T; statusCode: number };
export class ApiError extends Error {
  constructor(message: string, public status: number, public retryAfter = 60) { super(message); }
}
export function errorMessage(error: unknown) { return error instanceof Error ? error.message : "অনুরোধ সফল হয়নি। আবার চেষ্টা করুন।"; }
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    response = await fetch(`/api/backend${path}`, { method, credentials: "same-origin", cache: "no-store", headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch { throw new ApiError("ইন্টারনেট সংযোগ যাচাই করে আবার চেষ্টা করুন।", 0); }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    if (response.status === 401 && (path === "/auth/me" || path === "/auth/profile" || path.startsWith("/auth/users/") || path.startsWith("/users"))) window.dispatchEvent(new Event("akota:session-expired"));
    const fallback: Record<number, string> = { 400: "তথ্য যাচাই করুন।", 401: "লগইনের তথ্য বা পাসওয়ার্ড সঠিক নয়।", 403: "এই কাজের অনুমতি নেই।", 404: "তথ্য পাওয়া যায়নি।", 409: "তথ্যটি ইতিমধ্যে ব্যবহৃত হয়েছে।", 429: "অনুরোধের সীমা অতিক্রম হয়েছে। কিছুক্ষণ অপেক্ষা করুন।" };
    const retry = response.headers.get("retry-after");
    const seconds = retry ? (Number.isFinite(Number(retry)) ? Number(retry) : Math.ceil((Date.parse(retry) - Date.now()) / 1000)) : 60;
    throw new ApiError(result?.message || fallback[response.status] || "সার্ভারে সমস্যা হয়েছে। পরে চেষ্টা করুন।", response.status, Number.isFinite(seconds) ? Math.max(1, seconds) : 60);
  }
  return result;
}
export const authApi = {
  register: (name: string, email: string, password: string) => api<{ id: string }>("/auth/register", "POST", { name, email: email.trim().toLowerCase(), password }),
  login: (email: string, password: string) => api<{ user: Pick<UserProfile, "id" | "name" | "email" | "role"> }>("/auth/login", "POST", { email: email.trim().toLowerCase(), password }),
  me: () => api<UserProfile>("/auth/me"),
  updateProfile: (updates: PersonalUpdate) => api<UserProfile>("/auth/profile", "PATCH", updates),
  updateMember: (id: string, updates: AdminUpdate) => api<UserProfile>(`/auth/users/${encodeURIComponent(id)}/profile`, "PATCH", updates),
  changePassword: (currentPassword: string, newPassword: string) => api<unknown>("/auth/change-password", "POST", { currentPassword, newPassword }),
  forgotPassword: (email: string) => api<unknown>("/auth/forgot-password", "POST", { email }),
  sendOtp: (email: string) => api<unknown>("/auth/send-otp", "POST", { email }),
  verifyOtp: (email: string, otp: string) => api<{ resetToken: string; expiresInSeconds: number }>("/auth/verify-otp", "POST", { email, otp }),
  resetPassword: (email: string, resetToken: string, newPassword: string) => api<unknown>("/auth/reset-password", "POST", { email, resetToken, newPassword }),
  logout: () => api<unknown>("/auth/logout", "POST"),
};
export function validatePassword(password: string) {
  if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) throw new Error("পাসওয়ার্ড অন্তত ৮ অক্ষরের এবং সর্বোচ্চ ৭২ UTF-8 বাইটের হতে হবে।");
}
