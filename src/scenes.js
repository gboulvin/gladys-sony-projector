// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. They never fire a scene
// event themselves (a scene bound to it would loop through the integration);
// a throw fails this action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshProjector, switchProjector } from './devices/projector.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async turn_on(gladys, { config }) {
    logger.info('Scene action turn_on');
    return switchProjector(gladys, config, true);
  },
  async turn_off(gladys, { config }) {
    logger.info('Scene action turn_off');
    return switchProjector(gladys, config, false);
  },
  async refresh_status(gladys, { config }) {
    logger.info('Scene action refresh_status');
    return refreshProjector(gladys, config, { announce: false });
  },
};
