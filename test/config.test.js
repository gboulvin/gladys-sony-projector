import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig falls back to the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the host and converts numbers sent as strings', () => {
  const config = normalizeConfig({ host: ' 192.168.1.50 ', port: '4000', poll_frequency: '120' });
  assert.equal(config.host, '192.168.1.50');
  assert.equal(config.port, 4000);
  assert.equal(config.poll_frequency, 120);
});

test('normalizeConfig ignores a number that is not one', () => {
  assert.equal(normalizeConfig({ port: 'abc' }).port, DEFAULT_CONFIG.port);
});
