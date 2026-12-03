import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { projector, resetProjectorMemory } from '../src/devices/projector.js';
import { setTransport } from '../src/sdcp.js';
import { normalizeConfig } from '../src/config.js';
import { fakeProjector } from './helpers.js';

const config = normalizeConfig({ host: '192.168.1.50' });
const featureId = (gladys) => `${projector.deviceExternalId(gladys)}:on-off`;

beforeEach(() => resetProjectorMemory());
afterEach(() => setTransport());

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys stores NOT NULL', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), 'min/max');
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the projector is polled every minute and routed back by external_id', () => {
  const gladys = createFakeGladys();
  const device = projector.buildDevice(gladys, config);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(device.should_poll, true);
  assert.equal(findBlueprintByDevice(gladys, device), projector);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('the poller applies the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  fakeProjector();
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: projector.deviceExternalId(gladys) };
  const everyFiveMinutes = normalizeConfig({ host: 'h', poll_frequency: 300 });
  assert.equal(await pollDevice(gladys, device, everyFiveMinutes), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, everyFiveMinutes), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES * 4);
  assert.equal(await pollDevice(gladys, device, everyFiveMinutes), true);
  assert.equal(await pollDevice(gladys, { external_id: 'nope' }, everyFiveMinutes), false);
});

test('a poll publishes the power state', async () => {
  const sim = fakeProjector(3);
  const gladys = createFakeGladys();
  await projector.onPoll(gladys, config);
  assert.equal(gladys.fake.lastState(featureId(gladys)), 1);
  sim.status = 0;
  await projector.onPoll(gladys, config);
  assert.equal(gladys.fake.lastState(featureId(gladys)), 0);
});

test('a change seen by the poll fires power_changed, the first read does not', async () => {
  const sim = fakeProjector(0);
  const gladys = createFakeGladys();
  await projector.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first read: nothing to compare');
  await projector.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'unchanged');
  sim.status = 3;
  await projector.onPoll(gladys, config);
  assert.deepEqual(gladys.fake.sceneEvents, [
    { key: 'power_changed', data: { state: 'on', status: 'on' } },
  ]);
});

test('a projector that stops answering fires projector_unreachable once', async () => {
  const sim = fakeProjector(3);
  const gladys = createFakeGladys();
  await projector.onPoll(gladys, config);
  sim.down = true;
  await assert.rejects(projector.onPoll(gladys, config), /ECONNREFUSED/);
  await assert.rejects(projector.onPoll(gladys, config), /ECONNREFUSED/);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    ['projector_unreachable'],
  );
});

test('a user command powers the projector and publishes the feedback', async () => {
  const sim = fakeProjector(0);
  const gladys = createFakeGladys();
  await projector.onSetValue(gladys, { value: 1, config });
  assert.equal(sim.status, 1);
  assert.equal(gladys.fake.lastState(featureId(gladys)), 1, 'warming up counts as on');
  await projector.onSetValue(gladys, { value: 0, config });
  assert.equal(gladys.fake.lastState(featureId(gladys)), 0);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a command to an unreachable projector throws', async () => {
  fakeProjector().down = true;
  await assert.rejects(projector.onSetValue(createFakeGladys(), { value: 1, config }));
});

test('test_connection reports success, failure and a missing address', async () => {
  const sim = fakeProjector(3);
  const gladys = createFakeGladys();
  const run = (cfg) => projector.actions.test_connection(gladys, { config: cfg });
  assert.match((await run(config)).en, /answers/);
  sim.down = true;
  assert.match((await run(config)).en, /does not answer/);
  assert.match((await run(normalizeConfig())).en, /address/);
});
