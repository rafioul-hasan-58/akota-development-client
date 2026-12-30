import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code = ts.transpileModule(fs.readFileSync('src/lib/payment-calculation.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const compiled = { exports: {} };
new Function('exports', code)(compiled.exports);
const { monthlyDeadline, paymentTime, lateMonths, FINE_PER_SHARE } = compiled.exports;
test('deposit status distinguishes unpaid and overdue while keeping settled months paid', () => {
  const deadline = monthlyDeadline(2027, 1).getTime();
  assert.equal(compiled.exports.paymentStatus(2027, 1, false, deadline), 'unpaid');
  assert.equal(compiled.exports.paymentStatus(2027, 1, false, deadline + 1), 'late');
  assert.equal(compiled.exports.paymentStatus(2027, 1, true, deadline + 1), 'paid');
  assert.equal(compiled.exports.paymentStatus(2027, 2, false, deadline + 1), 'upcoming');
});
test('future installments become unpaid at the start of their month in Dhaka', () => {
  const status = compiled.exports.paymentStatus;
  const monthStart = Date.parse('2027-02-01T00:00:00+06:00');
  assert.equal(status(2027, 2, false, monthStart - 1), 'upcoming');
  assert.equal(status(2027, 2, false, monthStart), 'unpaid');
  assert.equal(status(2028, 1, false, monthStart), 'upcoming');
  assert.equal(status(2027, 1, false, Date.parse('2026-12-31T23:59:59+06:00')), 'upcoming');
  assert.equal(status(2027, 2, true, monthStart - 1, { fine: 0, paidOn: '2027-01-15T12:00:00+06:00' }), 'paid');
});
test('settled late payments remain distinct, including waived fines', () => {
  const deadline = monthlyDeadline(2027, 1).getTime();
  const status = compiled.exports.paymentStatus;
  assert.equal(status(2027, 1, true, deadline + 1000, { fine: 200, paidOn: new Date(deadline).toISOString() }), 'latePaid');
  assert.equal(status(2027, 1, true, deadline + 1000, { fine: 0, paidOn: new Date(deadline + 1).toISOString() }), 'latePaid');
  assert.equal(status(2027, 1, true, deadline + 1000, { fine: 0, paidOn: new Date(deadline).toISOString() }), 'paid');
});
test('first Friday is at 19:00 Bangladesh time, including a Friday on the first', () => {
  assert.equal(monthlyDeadline(2027, 1).toISOString(), '2027-01-01T13:00:00.000Z');
  assert.equal(monthlyDeadline(2027, 2).toISOString(), '2027-02-05T13:00:00.000Z');
  for (let year = 2027; year <= 2032; year++) for (let month = 1; month <= 12; month++) {
    const due = monthlyDeadline(year, month);
    assert.equal(due.getUTCDay(), 5);
    assert.ok(due.getUTCDate() <= 7);
    assert.equal(due.getUTCHours(), 13);
  }
});
test('exact deadline is on time; later instants are late', () => {
  assert.deepEqual(lateMonths(2027, [1, 2], paymentTime('2027-01-01T19:00')), []);
  assert.deepEqual(lateMonths(2027, [1, 2], paymentTime('2027-01-01T19:01')), [1]);
  assert.equal(lateMonths(2027, [1, 2, 3], paymentTime('2027-02-05T19:01')).length * 3 * FINE_PER_SHARE, 1200);
  assert.deepEqual(lateMonths(2027, [1, 2], paymentTime('2026-12-31T23:59')), []);
});
test('payment date parsing is independent of host timezone and rejects invalid dates', () => {
  assert.equal(paymentTime('2027-01-01T00:00').toISOString(), '2026-12-31T18:00:00.000Z');
  for (const value of ['', '2027-02-29T12:00', '2027-13-01T12:00', '2027-01-01', '2027-01-01T25:00']) assert.equal(paymentTime(value), null);
  assert.ok(paymentTime('2028-02-29T12:00'));
});
