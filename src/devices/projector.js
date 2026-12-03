// -----------------------------------------------------------------------------
// Device type: PROJECTOR. One Sony projector, driven locally over SDCP.
//
// The state is polled (SDCP has no push): a change seen by the poll fires the
// `power_changed` scene trigger, a projector that stops answering fires
// `projector_unreachable`.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { getPowerStatus, phaseOf, setPower, stateOf } from '../sdcp.js';

const DEVICE_TYPE = 'projector';
const logger = createLogger({ name: DEVICE_TYPE });

// One projector per integration: a constant id, so a new IP address never
// orphans the device, its history and its scenes.
const PLATFORM_DEVICE_ID = 'main';
const FEATURE = { ON_OFF: 'on-off' };

export const POWER_CHANGED_TRIGGER = 'power_changed';
export const UNREACHABLE_TRIGGER = 'projector_unreachable';

// Last known facts, to fire an event on a CHANGE only.
let lastPhase;
let reachable = true;

export function resetProjectorMemory() {
  lastPhase = undefined;
  reachable = true;
}

const ids = (gladys) => gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);

/**
 * Publish a status read from the projector. `announce` fires the scene
 * trigger on a change; a scene action passes false, so a scene never
 * re-triggers itself through the integration.
 */
export async function applyStatus(gladys, status, { announce = true } = {}) {
  const state = stateOf(status);
  const phase = phaseOf(status);
  await gladys.publishState(ids(gladys).feature(FEATURE.ON_OFF), state === 'on' ? 1 : 0);
  const changed = lastPhase !== undefined && lastPhase !== phase;
  lastPhase = phase;
  reachable = true;
  if (announce && changed) {
    await gladys.publishSceneEvent(POWER_CHANGED_TRIGGER, { state, status: phase });
  }
  return { state, status: phase };
}

/** Read the projector and publish what it says. Throws when unreachable. */
export async function refreshProjector(gladys, config, options) {
  try {
    return await applyStatus(gladys, await getPowerStatus(config), options);
  } catch (err) {
    if (reachable && options?.announce !== false) {
      reachable = false;
      await gladys
        .publishSceneEvent(UNREACHABLE_TRIGGER)
        .catch((e) => logger.error('publishSceneEvent failed', e));
    }
    throw err;
  }
}

/** Turn the projector on or off, then publish the status it reports. */
export async function switchProjector(gladys, config, on) {
  await setPower(config, on);
  // The projector answers "warming up" / "cooling down" right away.
  return refreshProjector(gladys, config, { announce: false });
}

export const projector = {
  key: DEVICE_TYPE,
  sceneTriggers: [POWER_CHANGED_TRIGGER, UNREACHABLE_TRIGGER],

  deviceExternalId(gladys) {
    return ids(gladys).device;
  },

  buildDevice(gladys) {
    return {
      name: 'Sony Projector',
      external_id: ids(gladys).device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Power',
          external_id: ids(gladys).feature(FEATURE.ON_OFF),
          category: DEVICE_FEATURE_CATEGORIES.SWITCH,
          type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: true,
          keep_history: true,
        },
      ],
    };
  },

  async onPoll(gladys, config) {
    await refreshProjector(gladys, config);
  },

  async onSetValue(gladys, { value, config }) {
    logger.info(`Command received: power ${value === 1 ? 'ON' : 'OFF'}`);
    // A failure throws: Gladys shows it to the user.
    await switchProjector(gladys, config, value === 1);
  },

  // Manifest action (Configuration screen): check the address and the link.
  actions: {
    async test_connection(gladys, { config }) {
      if (!config.host) {
        return {
          en: 'Enter the projector address first.',
          fr: "Saisissez d'abord l'adresse du projecteur.",
          de: 'Geben Sie zuerst die Adresse des Projektors ein.',
          es: 'Introduzca primero la dirección del proyector.',
        };
      }
      try {
        await refreshProjector(gladys, config, { announce: false });
      } catch (err) {
        logger.error('test_connection failed', err);
        return {
          en: `The projector does not answer on ${config.host}:${config.port}.`,
          fr: `Le projecteur ne répond pas sur ${config.host}:${config.port}.`,
          de: `Der Projektor antwortet nicht unter ${config.host}:${config.port}.`,
          es: `El proyector no responde en ${config.host}:${config.port}.`,
        };
      }
      return {
        en: 'The projector answers.',
        fr: 'Le projecteur répond.',
        de: 'Der Projektor antwortet.',
        es: 'El proyector responde.',
      };
    },
  },
};
