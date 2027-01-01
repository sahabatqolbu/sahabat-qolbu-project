import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monitorStatus } from '../routes/monitorStatus.js';

test('SQ private projection is disabled by default and rejects invalid or ambiguous bindings', async () => {
  const alias = 'A'.repeat(28), token = 'test_only_'.repeat(5);
  const pair = { alias, prospectId: 1, userId: 4 };
  const config = { SQ_MONITOR_READ_TOKEN: token, SQ_MONITOR_READ_PAIRS: JSON.stringify([pair]) };
  let calls = 0;
  const read = async input => {
    calls++;
    assert.deepEqual(input, pair);
    return { id: 1, status: 'BARU', phone: 'omitted', note: 'omitted', amount: 1 };
  };
  const run = async (body = {alias}, credential = token, query = read) => {
    const req = { get: () => 'Bearer ' + credential, body };
    const res = { code: 200, set(){}, status(n){this.code=n;return this}, json(data){return [this.code,data]} };
    return monitorStatus(config,query)(req,res);
  };
  assert.equal((await run())[0],404);
  config.SQ_MONITOR_READ_ENABLED = 'true';
  assert.equal((await run({alias},'denied'))[0],401);
  assert.equal((await run({alias,note:'x'}))[0],400);
  assert.equal((await run({alias:'Z'.repeat(28)}))[0],404);
  config.SQ_MONITOR_READ_PAIRS = JSON.stringify([pair,{...pair,alias:'B'.repeat(28)}]);
  assert.equal((await run())[0],404);
  assert.equal(calls,0);
  config.SQ_MONITOR_READ_PAIRS = JSON.stringify([pair]);
  assert.deepEqual(await run(),[200,{prospectId:1,status:'BARU',updatedAt:null}]);
  assert.equal((await run({alias},token,async()=>({id:2,status:'BARU'})))[0],404);
  assert.equal((await run({alias},token,async()=>({id:1,status:'LUNAS'})))[0],404);
  assert.equal((await run({alias},token,async()=>{throw Error('DB')}))[0],503);
});
