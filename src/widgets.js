// -----------------------------------------------------------------------------
// Dashboard widget: the projector power state and two shortcut buttons.
// Declared in the manifest `widgets`, registered by index.js.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { switchProjector } from './devices/projector.js';
import { getPowerStatus, phaseOf } from './sdcp.js';

const logger = createLogger({ name: 'widgets' });

export const PROJECTOR_WIDGET = 'projector';
const ACTIONS = { POWER_ON: 'power_on', POWER_OFF: 'power_off' };

const PHASES = {
  on: {
    label: { en: 'On', fr: 'Allumé', de: 'An', es: 'Encendido' },
    color: WIDGET_COLORS.SUCCESS,
  },
  warming_up: {
    label: { en: 'Warming up', fr: 'Démarrage', de: 'Startet', es: 'Arrancando' },
    color: WIDGET_COLORS.WARNING,
  },
  cooling_down: {
    label: { en: 'Cooling down', fr: 'Refroidissement', de: 'Kühlt ab', es: 'Enfriando' },
    color: WIDGET_COLORS.WARNING,
  },
  standby: {
    label: { en: 'Standby', fr: 'Veille', de: 'Standby', es: 'En espera' },
    color: WIDGET_COLORS.NEUTRAL,
  },
};

const UNREACHABLE = {
  label: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
  color: WIDGET_COLORS.DANGER,
};

async function currentPhase(config) {
  try {
    return PHASES[phaseOf(await getPowerStatus(config))];
  } catch (err) {
    logger.debug(`Widget read failed: ${err.message}`);
    return UNREACHABLE;
  }
}

export const WIDGETS = {
  [PROJECTOR_WIDGET]: {
    async get(gladys, { config }) {
      const phase = await currentPhase(config);
      return {
        ttl_seconds: 30,
        components: [
          {
            type: 'status',
            items: [
              {
                label: { en: 'Projector', fr: 'Projecteur', de: 'Projektor', es: 'Proyector' },
                icon: 'monitor',
                value: phase.label,
                color: phase.color,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Turn on', fr: 'Allumer', de: 'Einschalten', es: 'Encender' },
            icon: 'power',
            style: 'primary',
            action: { key: ACTIONS.POWER_ON },
          },
          {
            type: 'button',
            label: { en: 'Turn off', fr: 'Éteindre', de: 'Ausschalten', es: 'Apagar' },
            icon: 'power',
            style: 'secondary',
            action: { key: ACTIONS.POWER_OFF },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PROJECTOR_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.POWER_ON || actionKey === ACTIONS.POWER_OFF) {
        await switchProjector(gladys, config, actionKey === ACTIONS.POWER_ON);
        return actionKey === ACTIONS.POWER_ON
          ? { en: 'Turning on.', fr: 'Allumage.', de: 'Schaltet ein.', es: 'Encendiendo.' }
          : { en: 'Turning off.', fr: 'Extinction.', de: 'Schaltet aus.', es: 'Apagando.' };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (fire-and-forget, rate-limited). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
