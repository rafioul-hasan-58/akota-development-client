# Monthly Deposits integration

The admin Monthly Deposits tab currently uses `createMockDepositAdapter`. It is explicitly a demo: sample members, in-memory balances and sample receipts, with no network writes or persistent storage. Closing the tab resets it. No fallback silently converts a live error into a demo payment.

Inspection of the client and sibling `akota-server/src` found no deposit or monthly-due endpoints. The current same-origin proxy only allows authentication/profile routes. The API below is a **proposed contract**, not an existing server capability. Implement a `DepositAdapter` in a separate live module before enabling real payments.

## Required API

Use the existing `{ success, data, message, statusCode }` envelope and HttpOnly-cookie proxy authentication. Monetary values are integer paisa; month keys are `YYYY-MM`; `paidAt` is an ISO instant. The UI interprets entered payment times as Asia/Dhaka (UTC+06:00), independently of the browser timezone.

- `GET /admin/deposit-members?search=...`: return `DepositMember[]`, including backend-calculated standard installment, share count and membership number.
- `GET /admin/monthly-dues?search=...&month=...&payment=...&timing=...`: return `MonthlyDue[]`. Search names/numbers and filter payment and timing independently. A production adapter must exhaust pagination or implement visible pagination before returning this list.
- `POST /admin/monthly-dues/preview`: accept `{ memberId, months, paidAt, allocations? }`. Return `DepositQuote` with existing dues, future-month projections, snapshot shares, installment, one-time fine, principal/fine already paid, remaining balance, independent statuses, authoritative allocation splits and an opaque revision token. Omitted allocations request full balances. Preview must not persist future dues. Zero allocations are allowed for selected fully paid months.
- `POST /admin/deposits`: accept `DepositRequest` from `src/lib/deposits.ts`: member ID, allocations containing month/due ID/amount, total received, method, paidAt, reference, notes, previewVersion and idempotencyKey. Return `DepositReceipt`, including authenticated receiving admin and only months with positive allocations. Never accept a client-selected receiver. `demo` must be false for real receipts.

The server must authorize ADMIN/SUPER_ADMIN, validate all amounts and due ownership, enforce month uniqueness, ensure positive total equals received amount, reject overpayment, create future dues with share snapshots, and atomically save allocations and receipt. Monthly installment is shares × ৳2,000; late fine is snapshot shares × ৳200 once per overdue installment. The backend owns the due-date policy and partial-payment allocation order.

Return HTTP 409 with a stable `BALANCES_CHANGED` code if the preview is stale. The live adapter must map that code to `BalanceChangedError`. The UI refreshes dues, preserves entered amounts and payment details, exits review, and requires a fresh review. Do not classify every 409 as a balance change. Keep the idempotency key unchanged during retry after uncertain network failures; the server must replay the same receipt and reject a different request using that key. Persist this guarantee transactionally on the backend.

Extend the proxy with an explicit route/method allowlist, preserve search parameters (currently not forwarded), and keep origin checks, no-store caching, cookie authentication, and session-expiration handling. If using an Idempotency-Key header rather than the request field, explicitly forward it. Do not expose backend access tokens to browser code.

## Demo assumptions and verification

The mock treats the next month's start in Bangladesh as the deadline and applies principal before fines. These are demonstration assumptions, not production rules. One sample member has a partial current-month balance and another is fully paid. Historical or future months can be added to exercise overdue/advance allocation. Historical shares are snapshotted on mock payment. A paid late month remains PAID/LATE.

Run `node --test tests/deposits.test.mjs`, `npx tsc --noEmit`, and `npm run lint`. Manual acceptance: open admin menu → Monthly Deposits, select a demo member, add a cross-year range, edit partial allocations, match the received total, review and confirm. Check refreshed balances, sample receipt and print preview. Test empty search/filter results and disable network in a future live adapter to verify errors preserve inputs. ADMIN and SUPER_ADMIN access is recognized client-side; production authorization remains a backend responsibility.
