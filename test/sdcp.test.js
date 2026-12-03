import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  POWER_STATUS,
  buildRequest,
  getPowerStatus,
  parseResponse,
  phaseOf,
  setPower,
  setTransport,
  stateOf,
} from '../src/sdcp.js';

afterEach(() => setTransport());

// A projector answer: header, community, result, item, length, data.
const answer = (item, data, result = 1) =>
  Buffer.concat([
    Buffer.from([0x02, 0x0a]),
    Buffer.from('SONY'),
    Buffer.from([result, item >> 8, item & 0xff, data.length]),
    Buffer.from(data),
  ]);

const config = { host: '192.168.1.50', port: 53484 };

test('a get request follows the SDCP frame layout', () => {
  assert.equal(buildRequest(0x01, 0x0102).toString('hex'), '020a534f4e5901' + '0102' + '00');
});

test('a set power request carries its 2-byte data', () => {
  let sent;
  setTransport(async (target, request) => {
    sent = { target, request };
    return answer(0x0130, []);
  });
  return setPower(config, true).then(() => {
    assert.equal(sent.request.toString('hex'), '020a534f4e5900' + '0130' + '02' + '0001');
    assert.deepEqual(sent.target, { host: '192.168.1.50', port: 53484 });
  });
});

test('getPowerStatus decodes the status', async () => {
  setTransport(async () => answer(0x0102, [0x00, 0x03]));
  assert.equal(await getPowerStatus(config), POWER_STATUS.ON);
});

test('a refused command and a garbled answer throw', async () => {
  assert.throws(() => parseResponse(answer(0x0130, [0, 1], 0)), /refused/);
  assert.throws(() => parseResponse(Buffer.from([1, 2, 3])), /Invalid/);
  setTransport(async () => answer(0x0102, [0x00]));
  await assert.rejects(getPowerStatus(config), /Invalid power status/);
});

test('no address configured throws without touching the network', async () => {
  setTransport(async () => assert.fail('must not send'));
  await assert.rejects(getPowerStatus({ host: '', port: 53484 }), /No projector address/);
});

test('statuses map to a state and a phase', () => {
  assert.equal(stateOf(POWER_STATUS.ON), 'on');
  assert.equal(stateOf(POWER_STATUS.STARTING), 'on');
  assert.equal(stateOf(POWER_STATUS.COOLING), 'off');
  assert.equal(stateOf(POWER_STATUS.STANDBY), 'off');
  assert.equal(phaseOf(POWER_STATUS.STARTING_LAMP), 'warming_up');
  assert.equal(phaseOf(POWER_STATUS.COOLING_2), 'cooling_down');
  assert.equal(phaseOf(POWER_STATUS.SAVING_STANDBY), 'standby');
});
