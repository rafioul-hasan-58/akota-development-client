import { api, ApiError, errorMessage, type AdminUpdate, type UserProfile } from "./api";

export type AccessStatus = "ACTIVE" | "TERMINATED";
export type EditableUserRole = "ADMIN" | "USER";
export type ManagedUser = UserProfile;
export type UserSummary = Pick<ManagedUser, "id" | "name" | "email" | "role" | "status" | "membershipNumber" | "mobileNumber" | "shares" | "createdAt">;
type UserPage = { items: UserSummary[]; total: number; page: number; totalPages: number; limit: number };
export const usersApi = {
  async listAll() {
    const users = new Map<string, UserSummary>();
    // Exhaust pagination before applying share/date filters or showing aggregate counts.
    for (let page = 1; ; page++) {
      const { data } = await api<UserPage>(`/users?status=ALL&limit=100&page=${page}`);
      for (const user of data.items) users.set(user.id, user);
      if (page >= data.totalPages) return [...users.values()];
      if (!data.items.length) throw new Error("ইউজার তালিকা পরিবর্তিত হয়েছে। আবার লোড করুন।");
    }
  },
  get: (id: string) => api<ManagedUser>(`/users/${encodeURIComponent(id)}`),
  update: (id: string, updates: Omit<AdminUpdate, "membershipNumber">) => api<ManagedUser>(`/users/${encodeURIComponent(id)}`, "PATCH", updates),
  setStatus: (id: string, status: AccessStatus) => api<ManagedUser>(`/users/${encodeURIComponent(id)}/status`, "PATCH", { status }),
  setRole: (id: string, role: EditableUserRole) => api<ManagedUser>(`/users/${encodeURIComponent(id)}/role`, "PATCH", { role }),
};
export function canManageUserRole(actor: Pick<UserProfile, "id" | "role"> | null, target: UserSummary) {
  return !!actor && actor.role === "SUPER_ADMIN" && actor.id !== target.id && target.role !== "SUPER_ADMIN";
}
export function canManageUserAccess(actor: Pick<UserProfile, "id" | "role"> | null, target: UserSummary) {
  return !!actor && actor.id !== target.id && target.role !== "SUPER_ADMIN" &&
    (actor.role === "SUPER_ADMIN" || (actor.role === "ADMIN" && target.role === "USER"));
}
export function userActionError(error: unknown) {
  if (!(error instanceof ApiError)) return errorMessage(error);
  const messages: Record<number, string> = {
    400: "অনুরোধের তথ্য সঠিক নয়। তথ্য যাচাই করুন।",
    401: "সেশন শেষ হয়েছে। আবার সাইন ইন করুন।",
    403: "এই ইউজারকে পরিবর্তন করার অনুমতি নেই।",
    404: "ইউজার পাওয়া যায়নি। তালিকা রিফ্রেশ করুন।",
    409: "ইউজারের তথ্য পরিবর্তিত হয়েছে। রিফ্রেশ করে আবার পর্যালোচনা করুন।",
  };
  return messages[error.status] ?? errorMessage(error);
}
export const userDate = (date: string) => new Date(date).toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka", year: "numeric", month: "short", day: "numeric" });
export function filterUsers(users: UserSummary[], search: string, shares: string, newest: boolean) {
  return users.filter(user => `${user.name} ${user.email} ${user.membershipNumber ?? ""} ${user.mobileNumber ?? ""}`.toLowerCase().includes(search.trim().toLowerCase()) && (shares === "" || user.shares === Number(shares)))
    .sort((a, b) => (newest ? -1 : 1) * (Date.parse(a.createdAt) - Date.parse(b.createdAt)) || a.id.localeCompare(b.id));
}
