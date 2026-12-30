# Admin Add Payment

Open the admin menu → Monthly Deposits to view recent deposits at `/admin/deposits`. The list defaults to the current Bangladesh calendar year and supports choosing another installment year. It uses `GET /payments/recent?year=YYYY&page=N&limit=20` and preserves the server's newest-added order (`createdAt` descending, then `id` descending). Rows display the entered payment date (`paidOn`). Previous/next pagination, totals, loading, empty, and retry states are provided. Changing years resets to page one.

Click **+ Add Deposit** to open the Bengali Add Payment screen at `/admin/deposits/add`. Use the admin menu's Monthly Deposits entry to return to recent deposits. ADMIN and SUPER_ADMIN can use it; the server also authorizes every write. The member picker loads all pages of the existing user directory and shows active members supported by the payment API.

The form offers four compact year buttons (25, 26, 27, 28) and minimal month buttons supporting multiple unpaid months. Shares always come from the member's current User.shares; the cashier cannot override them. Saved payments retain that snapshot without changing the member profile.

Payment time uses compact inline day/month/year and hour/minute/AM-PM selectors, in Bangladesh time (UTC+06:00), initially the current date and time. Changing the month or year clamps the day to a valid date. The deadline is the first Friday of the installment month at 19:00. Exactly 19:00 is on time; a later instant incurs ৳200 per current share for that month. Future months have no fine. For late months, automatic fine calculation is selected by default; selecting the custom fine radio reveals the amount input. Changing the member, year, selected months or payment time recalculates the suggested fine.

## API

The existing proxy forwards authenticated requests to:

- `GET /payments/members/:userId?year=2027` — all twelve months and saved payments.
- `POST /payments/preview` — validated payment breakdown without writes.
- `POST /payments` — atomically saves all selected months.

Both POST endpoints accept this body (amounts are whole BDT):

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "year": 2027,
  "months": [1, 2, 3],
  "fine": 501,
  "method": "NOGOD",
  "paidOn": "2027-02-05T13:01:00.000Z"
}
```

Do not send shares, amount or receivedBy. The server derives them from the member record, rate and authenticated cashier.

**Updated fine semantics:** `fine` is the total for the entire batch, replacing the former per-month override. Omit it for automatic calculation; zero explicitly waives it. A nonzero fine without late months is rejected. An edited total is divided across late months in chronological order, with any whole-taka remainder allocated to the earliest months. On-time months always receive zero. In the example, January receives ৳251, February ৳250, and March ৳0. For a member with three current shares, total: ৳18,501.

Payment enums remain `CASH`, `BKASH`, `NOGOD`, `BANK`. The UI displays `NOGOD` as নগদ.

Save first fetches a preview and opens a confirmation dialog. Confirmation rechecks the preview, then creates the payment. An in-flight lock prevents repeated clicks. Existing server transactions and the unique member/year/month constraint prevent duplicate month payments. Failed or uncertain saves refresh the grid before another attempt; they never silently fall back to demo data. Successful saves clear the selected months and reload paid status.

Deploy the updated server payment DTO/calculation/service together with the client because the fine override semantics changed. Apply the schema rollout and unique indexes described in the server docs/schema-update.md before accepting payments.

## Checks

- Client: `node --test tests/payment-calculation.test.mjs`, `npx tsc --noEmit`, targeted ESLint, `npm run build`.
- Server: `npx jest --runInBand src/modules/payments`, `npx tsc --noEmit --incremental false`.
- Browser: select a member; verify their shares; select several months; change the payment time across the deadline; edit/waive the fine; confirm the breakdown; save once; verify refreshed green, locked months.
