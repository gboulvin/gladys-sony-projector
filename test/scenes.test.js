import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { resetProjectorMemory } from '../src/devices/projector.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { setTransport } from '../src/sdcp.js';
import { normalizeConfig } from '../src/config.js';
import { fakeProjector } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ host: '192.168.1.50' });

beforeEach(() => resetProjectorMemory());
afterEach(() => setTransport());

test('turn_on and turn_off drive the projector and return their outputs', async () => {
  const sim = fakeProjector(0);
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.turn_on(gladys, { fields: {}, config }), {
    state: 'on',
    status: 'warming_up',
  });
  assert.equal(sim.status, 1);
  assert.deepEqual(await SCENE_ACTIONS.turn_off(gladys, { fields: {}, config }), {
    state: 'off',
    status: 'cooling_down',
  });
});

test('refresh_status reads the status', async () => {
  fakeProjector(3);
  const out = await SCENE_ACTIONS.refresh_status(createFakeGladys(), { fields: {}, config });
  assert.deepEqual(out, { state: 'on', status: 'on' });
});

test('scene actions never fire a scene event, even on a change', async () => {
  fakeProjector(0);
  const gladys = createFakeGladys();
  await SCENE_ACTIONS.refresh_status(gladys, { fields: {}, config });
  await SCENE_ACTIONS.turn_on(gladys, { fields: {}, config });
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a scene action on an unreachable projector throws', async () => {
  fakeProjector().down = true;
  await assert.rejects(SCENE_ACTIONS.turn_on(createFakeGladys(), { fields: {}, config }));
});

test('the outputs returned are the ones declared', async () => {
  fakeProjector(3);
  for (const action of manifest.scene_actions) {
    const out = await SCENE_ACTIONS[action.key](createFakeGladys(), { fields: {}, config });
    assert.deepEqual(Object.keys(out).sort(), action.outputs.map((o) => o.key).sort());
  }
});

test('power_changed data only carries keys the trigger declares', async () => {
  const sim = fakeProjector(0);
  const gladys = createFakeGladys();
  const { projector } = await import('../src/devices/projector.js');
  await projector.onPoll(gladys, config);
  sim.status = 3;
  await projector.onPoll(gladys, config);
  const trigger = manifest.scene_triggers.find((t) => t.key === 'power_changed');
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const key of Object.keys(gladys.fake.sceneEvents[0].data)) {
    assert.ok(declared.includes(key), `data.${key} would be dropped by the core`);
  }
});
