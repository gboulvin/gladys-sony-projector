import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { resetProjectorMemory } from '../src/devices/projector.js';
import { PROJECTOR_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { setTransport } from '../src/sdcp.js';
import { normalizeConfig } from '../src/config.js';
import { fakeProjector } from './helpers.js';

const config = normalizeConfig({ host: '192.168.1.50' });
const widget = WIDGETS[PROJECTOR_WIDGET];
const getContent = () =>
  widget.get(createFakeGladys(), { settings: {}, language: 'en', units: 'metric', config });

beforeEach(() => resetProjectorMemory());
afterEach(() => setTransport());

test('the content is valid and shows the projector phase', async () => {
  fakeProjector(3);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const [item] = content.components.find((c) => c.type === 'status').items;
  assert.equal(item.value.en, 'On');
  assert.equal(item.color, 'success');
});

test('an unreachable projector shows in red, the content stays valid', async () => {
  fakeProjector().down = true;
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('the buttons turn the projector on and off', async () => {
  const sim = fakeProjector(0);
  const gladys = createFakeGladys();
  await widget.action(gladys, { actionKey: 'power_on', params: {}, config });
  assert.equal(sim.status, 1);
  await widget.action(gladys, { actionKey: 'power_off', params: {}, config });
  assert.equal(sim.status, 4);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }));
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
});
