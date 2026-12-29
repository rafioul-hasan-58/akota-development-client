import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
// Compile only these isolated TS modules in memory; no generated files or global hooks.
function load(path, imports = {}) {
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => imports[name], compiled, compiled.exports);
  return compiled.exports;
}
const core = load('src/lib/deposits.ts');
const { createMockDepositAdapter } = load('src/lib/deposits-mock.ts', { './deposits': core });
const admin = { id: 'admin', name: 'Admin', role: 'ADMIN' };
test('loaded users replace sample members and use their configured installment', async () => {
  const members = [{ id: 'user-1', name: 'User One', membershipNumber: 'AK-1', shares: 2, monthlyInstallment: 350000 }];
  let calls = 0;
  const adapter = createMockDepositAdapter(admin, async () => { calls++; return members; });
  const [options, rows] = await Promise.all([adapter.members(''), adapter.list({ search: '', month: '2027-02', payment: '', timing: '' })]);
  assert.deepEqual(options, members);
  assert.equal(calls, 1);
  assert.equal(rows.length, 1);
  const quote = await adapter.preview('user-1', ['2027-02'], '2027-02-15T06:00:00.000Z');
  assert.equal(quote.total, 350000);
  assert.equal(quote.dues[0].paid, 0);
});
function request(quote, overrides = {}) {
  return { memberId: 'demo-1', allocations: quote.allocations, totalReceived: quote.total, method: 'Cash', paidAt: '2027-02-15T06:00:00.000Z', reference: '', notes: '', previewVersion: quote.version, idempotencyKey: 'test-key', ...overrides };
}
test('cross-year ranges and precise currency parsing', () => {
  assert.deepEqual(core.monthRange('2026-12', '2027-02'), ['2026-12', '2027-01', '2027-02']);
  assert.throws(() => core.monthRange('2027-02', '2027-01'));
  assert.throws(() => core.monthRange('2027-13'));
  assert.equal(core.moneyInput('0.29'), 29);
  assert.ok(Number.isNaN(core.moneyInput('1.999')));
  assert.ok(Number.isNaN(core.moneyInput('-1')));
  assert.equal(core.paymentInstant('2027-01-01T00:00'), '2026-12-31T18:00:00.000Z');
});
test('three shares, three months, one overdue fine; repeat submit is idempotent', async () => {
  const adapter = createMockDepositAdapter(admin);
  const quote = await adapter.preview('demo-1', ['2027-01', '2027-02', '2027-03'], '2027-02-15T06:00:00.000Z');
  assert.equal(quote.principal, 1800000); assert.equal(quote.fine, 60000); assert.equal(quote.total, 1860000);
  const payload = request(quote);
  const receipt = await adapter.record(payload);
  assert.equal(receipt.demo, true);
  assert.deepEqual(await adapter.record(payload), receipt);
  const after = await adapter.preview('demo-1', ['2027-01'], payload.paidAt);
  assert.equal(after.dues[0].balance, 0);
  assert.equal(after.dues[0].paymentStatus, 'PAID'); assert.equal(after.dues[0].timingStatus, 'LATE');
  await assert.rejects(adapter.preview('demo-1', ['2027-01'], payload.paidAt, [{ month: '2027-01', dueId: after.dues[0].id, amount: 1 }]));
});
test('partial allocation, stale preview, duplicate month and overpayment checks', async () => {
  const adapter = createMockDepositAdapter(admin);
  const date = '2027-02-15T06:00:00.000Z';
  const initial = await adapter.preview('demo-1', ['2027-01'], date);
  const partial = await adapter.preview('demo-1', ['2027-01'], date, [{ month: '2027-01', dueId: initial.dues[0].id, amount: 100000 }]);
  assert.equal(partial.principal, 100000); assert.equal(partial.fine, 0);
  await adapter.record(request(partial));
  await assert.rejects(adapter.record(request(initial, { idempotencyKey: 'stale' })), core.BalanceChangedError);
  const after = await adapter.preview('demo-1', ['2027-01'], date);
  assert.equal(after.dues[0].paymentStatus, 'PARTIAL'); assert.equal(after.dues[0].fine, 60000);
  await assert.rejects(adapter.preview('demo-1', ['2027-01', '2027-01'], date));
  await assert.rejects(adapter.record(request(after, { totalReceived: 1, idempotencyKey: 'mismatch' })));
});
test('admin permissions', async () => {
  await assert.rejects(createMockDepositAdapter({ ...admin, role: 'USER' }).members(''));
  assert.equal((await createMockDepositAdapter({ ...admin, role: 'SUPER_ADMIN' }).members('')).length, 2);
});

test('concurrent duplicate submissions return the same receipt', async () => {
  const adapter = createMockDepositAdapter(admin);
  const quote = await adapter.preview('demo-1', ['2027-01'], '2027-02-15T06:00:00.000Z');
  const payload = request(quote);
  const [first, second] = await Promise.all([adapter.record(payload), adapter.record(payload)]);
  assert.deepEqual(first, second);
  assert.equal((await adapter.preview('demo-1', ['2027-01'], payload.paidAt)).dues[0].balance, 0);
});
