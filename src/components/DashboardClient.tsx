"use client";

import React, { useState } from "react";
import { BrandBadge } from "@/components/BrandBadge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Home,
  LayoutGrid,
  LogOut,
  PieChart,
  ReceiptText,
  ShieldCheck,
  TrendingUp,
  User,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { DepositActivity } from "@/components/DepositActivity";
import { AdminMenu, ADMIN_LINKS } from "@/components/AdminMenu";
import { AdminDashboardClient, type AdminTab } from "@/components/AdminDashboardClient";
import { ProfileEditor } from "@/components/ProfileEditor";
import {
  DEPOSIT_HISTORY,
  MONTHLY_GROWTH_BARS,
  PORTFOLIO_INVESTMENTS,
  formatBDT,
} from "@/lib/mock-data";

type TabId = "overview" | "deposits" | "activity" | "investments" | "profile";

const TABS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "deposits", label: "Deposits", icon: ReceiptText },
  { id: "activity", label: "Activity", icon: CalendarDays },
  { id: "investments", label: "Invest", icon: PieChart },
  { id: "profile", label: "Profile", icon: User },
];

export function DashboardClient() {
  const router = useRouter();
  const { user, isHydrated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [demoNotice, setDemoNotice] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab | null>(null);
  const isAdmin = user?.accountRole === "admin";
  const selectTab = (tab: TabId) => { setAdminTab(null); setActiveTab(tab); };

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-200 border-t-sky-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#07286d]">
          Member Access Only
        </h1>
        <p className="mt-2 text-[14px] text-slate-600">
          Please log in to view your Akota Development Group shareholder
          overview, deposits, and investments.
        </p>
        <div className="mt-6 flex w-full flex-col gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] text-[14.5px] font-semibold text-white shadow-md shadow-sky-300/50"
          >
            Login to Portal
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-sky-200 bg-white text-[14px] font-semibold text-[#0a3b9e]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const totalEquity = user.totalDeposited + user.estimatedProfit;

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Compact Mobile-First Header */}
      <header className="sticky top-0 z-30 border-b border-sky-100/80 bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex min-h-22 max-w-lg items-center justify-between gap-2 px-4">
          {isAdmin && <AdminMenu active={adminTab} onSelect={setAdminTab} />}
          <Link href="/" className="group flex min-w-0 items-center gap-2.5">
            <span className={isAdmin ? "hidden min-[400px]:block" : ""}><BrandBadge /></span>
            <div className="leading-tight">
              <p className="text-[14px] font-bold text-[#07286d]">
                Dashboard
              </p>
              <p className="text-[11px] font-medium text-sky-600">
                {isAdmin ? "Admin" : "Member"} ? {user.id}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
          <button type="button" onClick={handleLogout} aria-label="Log out" className="rounded-full bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"><LogOut className="h-4 w-4" /></button>
          <Link
            href="/"
            aria-label="Home"
            className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1.5 text-[12px] font-semibold text-sky-700 ring-1 ring-sky-200/70 transition-colors hover:bg-sky-100"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          </div>
        </div>
      </header>

      {/* Main Mobile Content Area */}
      <main className="mx-auto w-full max-w-lg px-4 pt-5">
        <div className="mb-3 flex items-center justify-between rounded-2xl bg-sky-50/90 px-3.5 py-2 text-[11.5px] font-medium text-sky-800 ring-1 ring-sky-100">
          <span>Sample preview data shown for client layout review.</span>
          <span className="font-semibold text-sky-600">Demo</span>
        </div>

        {isAdmin && <section className="mb-4 hidden rounded-2xl border border-sky-100 bg-white p-4 sm:block"><h2 className="text-sm font-bold text-[#07286d]">Admin tools</h2><div className="mt-3 flex flex-wrap gap-2">{ADMIN_LINKS.map(({ id, label }) => <button key={id} type="button" onClick={() => setAdminTab(id)} aria-pressed={adminTab === id} className={`rounded-xl px-3 py-2 text-xs font-semibold ${adminTab === id ? "bg-[#07286d] text-white" : "bg-sky-50 text-sky-700"}`}>{label}</button>)}</div></section>}
        {isAdmin && <div hidden={adminTab === null}><AdminDashboardClient key={user.id} tab={adminTab ?? "overview"} setTab={setAdminTab} /></div>}
        <AnimatePresence mode="wait">
          {(!isAdmin || adminTab === null) && activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              {/* Total Equity Hero Card */}
              <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-sky-500 via-[#0284c7] to-[#0a3b9e] p-5 text-white shadow-[0_20px_40px_-15px_rgba(14,165,233,0.55)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-white/15 blur-2xl"
                />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-[12px] font-medium text-sky-100">
                      Welcome back, {user.name}
                    </p>
                    <h1 className="mt-1 text-[30px] font-extrabold tracking-tight">
                      {formatBDT(totalEquity)}
                    </h1>
                    <p className="mt-0.5 text-[12px] text-sky-100/90">
                      Total Shareholder Value ({user.shares} Shares)
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Active
                  </span>
                </div>

                <div className="relative mt-5 flex items-center justify-between rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-[12.5px]">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    <span>December deposit paid</span>
                  </div>
                  <span className="text-[11.5px] font-semibold text-sky-100">
                    Next: {user.nextDueDate}
                  </span>
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                    <Wallet className="h-4.5 w-4.5" />
                  </div>
                  <p className="mt-3 text-[11.5px] font-medium text-slate-500">
                    Total Deposited
                  </p>
                  <p className="mt-0.5 text-[18px] font-extrabold text-[#07286d]">
                    {formatBDT(user.totalDeposited)}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <TrendingUp className="h-4.5 w-4.5" />
                  </div>
                  <p className="mt-3 text-[11.5px] font-medium text-slate-500">
                    Est. Profit Share
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[18px] font-extrabold text-emerald-600">
                    +{formatBDT(user.estimatedProfit)}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#0a4db8]">
                    <CalendarClock className="h-4.5 w-4.5" />
                  </div>
                  <p className="mt-3 text-[11.5px] font-medium text-slate-500">
                    Monthly Deposit
                  </p>
                  <p className="mt-0.5 text-[18px] font-extrabold text-[#07286d]">
                    {formatBDT(user.monthlyInstallment)}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <PieChart className="h-4.5 w-4.5" />
                  </div>
                  <p className="mt-3 text-[11.5px] font-medium text-slate-500">
                    Active Pool Size
                  </p>
                  <p className="mt-0.5 text-[18px] font-extrabold text-[#07286d]">
                    ৳ 58.3L
                  </p>
                </div>
              </div>

              {/* Group Pool Growth Bar Chart */}
              <div className="rounded-[24px] border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#07286d]">
                      Pool Growth Trend
                    </h2>
                    <p className="text-[11.5px] text-slate-500">
                      Last 6 months combined capital
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-600">
                    +20.9%
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-4 flex h-28 items-end gap-2.5">
                  {MONTHLY_GROWTH_BARS.map((bar, i) => (
                    <div
                      key={bar.label}
                      className="flex flex-1 flex-col items-center gap-1.5"
                    >
                      <div className="relative flex h-24 w-full items-end overflow-hidden rounded-t-xl bg-sky-50">
                        <motion.div
                          className={`w-full rounded-t-xl ${
                            i === MONTHLY_GROWTH_BARS.length - 1
                              ? "bg-gradient-to-t from-[#0a3b9e] to-sky-400"
                              : "bg-gradient-to-t from-sky-500 to-sky-300"
                          }`}
                          initial={{ height: 0 }}
                          animate={{ height: `${bar.value}%` }}
                          transition={{ duration: 0.55, delay: i * 0.06 }}
                        />
                      </div>
                      <span className="text-[10.5px] font-semibold text-slate-400">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Deposits Preview */}
              <div className="rounded-[24px] border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[15px] font-bold text-[#07286d]">
                    Recent Deposits
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectTab("deposits")}
                    className="text-[12px] font-semibold text-sky-600"
                  >
                    See all →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {DEPOSIT_HISTORY.slice(0, 3).map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between rounded-2xl bg-sky-50/55 px-3.5 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            rec.status === "Paid"
                              ? "bg-emerald-100 text-emerald-600"
                              : "bg-amber-100 text-amber-600"
                          }`}
                        >
                          {rec.status === "Paid" ? (
                            <CheckCircle2 className="h-4.5 w-4.5" />
                          ) : (
                            <Clock3 className="h-4.5 w-4.5" />
                          )}
                        </div>
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#07286d]">
                            {rec.month}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {rec.date} • {rec.method}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[13.5px] font-bold text-[#07286d]">
                          {formatBDT(rec.amount)}
                        </p>
                        <p
                          className={`text-[10.5px] font-semibold ${
                            rec.status === "Paid"
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }`}
                        >
                          {rec.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {(!isAdmin || adminTab === null) && activeTab === "deposits" && (
            <motion.div
              key="deposits"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              <div className="rounded-[24px] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/60">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-[18px] font-extrabold text-[#07286d]">
                      Monthly Deposits
                    </h1>
                    <p className="text-[12.5px] text-slate-500">
                      {user.shares} shares × ৳ 2,000 / month
                    </p>
                  </div>
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-[11.5px] font-bold text-sky-700">
                    {formatBDT(user.monthlyInstallment)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDemoNotice((prev) => !prev)}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] text-[13.5px] font-semibold text-white shadow-md shadow-sky-200 transition-all active:scale-[0.98]"
                >
                  Pay January 2027 Installment
                </button>

                {demoNotice && (
                  <p className="mt-2.5 rounded-xl bg-sky-50 px-3 py-2 text-[12px] text-sky-700 ring-1 ring-sky-200/80">
                    Payment gateway / receipt submission will connect here in
                    production.
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                {DEPOSIT_HISTORY.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/40"
                  >
                    <div>
                      <p className="text-[14px] font-bold text-[#07286d]">
                        {rec.month}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-slate-500">
                        {rec.date} • {rec.method}
                      </p>
                      <p className="mt-0.5 font-mono text-[10.5px] text-slate-400">
                        Ref: {rec.reference}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[15px] font-extrabold text-[#07286d]">
                        {formatBDT(rec.amount)}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                          rec.status === "Paid"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {(!isAdmin || adminTab === null) && activeTab === "investments" && (
            <motion.div
              key="investments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              <div className="rounded-[24px] bg-gradient-to-br from-sky-500 to-[#0a3b9e] p-5 text-white shadow-lg shadow-sky-200/70">
                <p className="text-[12px] font-medium text-sky-100">
                  Collective Invested Capital
                </p>
                <p className="mt-1 text-[28px] font-extrabold">৳ 58.3 Lakh</p>
                <p className="mt-1 text-[12px] text-sky-100/90">
                  Diversified across 3 active growth sectors + reserve buffer
                </p>
              </div>

              <div className="space-y-3">
                {PORTFOLIO_INVESTMENTS.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[14.5px] font-bold text-[#07286d]">
                          {item.sector}
                        </h3>
                        <p className="mt-0.5 text-[12px] text-slate-500">
                          {item.note}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700">
                        {item.amount}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-semibold">
                        <span className="text-slate-500">
                          {item.allocationPct}% allocation
                        </span>
                        <span className="text-sky-600">
                          {item.expectedReturn}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#0a4db8]"
                          initial={{ width: 0 }}
                          animate={{ width: `${item.allocationPct}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.08 }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {(!isAdmin || adminTab === null) && activeTab === "activity" && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="rounded-[26px] border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/60"
            >
              <h1 className="text-lg font-extrabold text-[#07286d]">Monthly Deposit Activity</h1>
              <p className="mt-1 text-xs text-slate-500">Select a month to explore your deposit history.</p>
              <DepositActivity records={DEPOSIT_HISTORY} />
            </motion.div>
          )}

          {(!isAdmin || adminTab === null) && activeTab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              <div className="relative flex flex-col items-center rounded-[26px] border border-sky-100 bg-white p-6 text-center shadow-sm shadow-sky-100/60">
                <ProfileEditor>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-[#0a3b9e] text-xl font-extrabold text-white shadow-md shadow-sky-200">
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <h1 className="mt-3 text-[19px] font-extrabold text-[#07286d]">
                  {user.name}
                </h1>
                <p className="text-[12.5px] font-medium text-sky-600">
                  {user.role} • {user.id}
                </p>

                <div className="mt-5 w-full divide-y divide-sky-100 rounded-2xl bg-sky-50/50 text-left">
                  {[
                    ["Member Since", user.memberSince],
                    ["Total Shares", `${user.shares} Active Shares`],
                    ["Email", user.email],
                    ["Phone", user.phone],
                    ["Nominee", user.nominee],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 px-4 py-3 text-[13px]"
                    >
                      <span className="font-medium text-slate-500">{label}</span>
                      <span className="min-w-0 break-words font-semibold text-[#07286d] [overflow-wrap:anywhere]">{val}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex w-full flex-col gap-2.5">
                  <Link
                    href="/"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white text-[14px] font-semibold text-[#0a3b9e] hover:bg-sky-50"
                  >
                    <Home className="h-4 w-4" />
                    <span>Back to Home</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-rose-50 text-[14px] font-semibold text-rose-600 transition-colors hover:bg-rose-100"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
                </ProfileEditor>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile-Specific Bottom Navigation Bar */}
      <nav
        aria-label="Dashboard navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-sky-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 px-2 py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = (!isAdmin || adminTab === null) && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex flex-col items-center gap-1 rounded-2xl py-1.5 transition-colors ${
                  isActive ? "text-sky-600" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="dashboardTabPill"
                    className="absolute inset-x-2 inset-y-0 -z-10 rounded-2xl bg-sky-50"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
                <span className="text-[10.5px] font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
