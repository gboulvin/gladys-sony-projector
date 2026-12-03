// -----------------------------------------------------------------------------
// SDCP (Simple Display Control Protocol): the TCP protocol Sony video
// projectors speak on port 53484, the one the Home Assistant integration uses
// through the `pysdcp` library. Local only: no cloud, no account.
//
// Frame sent:    version(1) category(1) community(4) action(1) item(2) length(1) data
// Frame received: version(1) category(1) community(4) result(1) item(2) length(1) data
// `result` is 0x01 when the projector accepted the command.
// -----------------------------------------------------------------------------

import net from 'node:net';

const VERSION = 0x02;
const CATEGORY = 0x0a; // projector
const COMMUNITY = Buffer.from('SONY', 'ascii');
const HEADER_LENGTH = 2 + COMMUNITY.length;
const RESPONSE_OK = 0x01;

export const ACTION = { SET: 0x00, GET: 0x01 };
export const ITEM = { SET_POWER: 0x0130, GET_POWER_STATUS: 0x0102 };
export const POWER_COMMAND = { STANDBY: 0x0000, ON: 0x0001 };

// Values of the "power status" item.
export const POWER_STATUS = {
  STANDBY: 0,
  STARTING: 1,
  STARTING_LAMP: 2,
  ON: 3,
  COOLING: 4,
  COOLING_2: 5,
  SAVING_COOLING: 6,
  SAVING_COOLING_2: 7,
  SAVING_STANDBY: 8,
};

/** Build a request frame. */
export function buildRequest(action, item, data = Buffer.alloc(0)) {
  const frame = Buffer.alloc(HEADER_LENGTH + 4 + data.length);
  frame[0] = VERSION;
  frame[1] = CATEGORY;
  COMMUNITY.copy(frame, 2);
  frame[HEADER_LENGTH] = action;
  frame.writeUInt16BE(item, HEADER_LENGTH + 1);
  frame[HEADER_LENGTH + 3] = data.length;
  data.copy(frame, HEADER_LENGTH + 4);
  return frame;
}

/** Number of bytes a complete response frame takes, or null if incomplete. */
export function responseLength(buffer) {
  if (buffer.length < HEADER_LENGTH + 4) {
    return null;
  }
  const total = HEADER_LENGTH + 4 + buffer[HEADER_LENGTH + 3];
  return buffer.length >= total ? total : null;
}

/** Parse a complete response frame. Throws when the projector refused. */
export function parseResponse(buffer) {
  if (responseLength(buffer) === null || buffer[0] !== VERSION || buffer[1] !== CATEGORY) {
    throw new Error('Invalid answer from the projector');
  }
  const item = buffer.readUInt16BE(HEADER_LENGTH + 1);
  const data = buffer.subarray(HEADER_LENGTH + 4, HEADER_LENGTH + 4 + buffer[HEADER_LENGTH + 3]);
  if (buffer[HEADER_LENGTH] !== RESPONSE_OK) {
    throw new Error(`The projector refused the command (item 0x${item.toString(16)})`);
  }
  return { item, data };
}

/** Real transport: one TCP request, one response. */
export function tcpSend({ host, port, timeoutMs = 5000 }, request) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    let received = Buffer.alloc(0);
    const finish = (err, value) => {
      socket.destroy();
      if (err) {
        reject(err);
      } else {
        resolve(value);
      }
    };
    socket.setTimeout(timeoutMs, () => finish(new Error(`Projector ${host} timed out`)));
    socket.on('error', (err) => finish(err));
    socket.on('connect', () => socket.write(request));
    socket.on('data', (chunk) => {
      received = Buffer.concat([received, chunk]);
      const length = responseLength(received);
      if (length !== null) {
        finish(null, received.subarray(0, length));
      }
    });
    socket.on('close', () => finish(new Error('Connection closed by the projector')));
  });
}

// The transport is replaceable so the tests never open a socket.
let send = tcpSend;
export function setTransport(transport = tcpSend) {
  send = transport;
}

async function exchange(config, action, item, data) {
  if (!config.host) {
    throw new Error('No projector address configured');
  }
  const answer = await send(
    { host: config.host, port: config.port },
    buildRequest(action, item, data),
  );
  return parseResponse(answer);
}

/** Read the power status (one of POWER_STATUS). */
export async function getPowerStatus(config) {
  const { data } = await exchange(config, ACTION.GET, ITEM.GET_POWER_STATUS);
  if (data.length < 2) {
    throw new Error('Invalid power status answer');
  }
  return data.readUInt16BE(0);
}

/** Turn the projector on or put it in standby. */
export async function setPower(config, on) {
  const data = Buffer.alloc(2);
  data.writeUInt16BE(on ? POWER_COMMAND.ON : POWER_COMMAND.STANDBY);
  await exchange(config, ACTION.SET, ITEM.SET_POWER, data);
}

/** 'on' when the projector is on or warming up, 'off' otherwise. */
export function stateOf(status) {
  return [POWER_STATUS.STARTING, POWER_STATUS.STARTING_LAMP, POWER_STATUS.ON].includes(status)
    ? 'on'
    : 'off';
}

/** Readable phase, the `status` of scene triggers and outputs. */
export function phaseOf(status) {
  switch (status) {
    case POWER_STATUS.STARTING:
    case POWER_STATUS.STARTING_LAMP:
      return 'warming_up';
    case POWER_STATUS.ON:
      return 'on';
    case POWER_STATUS.COOLING:
    case POWER_STATUS.COOLING_2:
    case POWER_STATUS.SAVING_COOLING:
    case POWER_STATUS.SAVING_COOLING_2:
      return 'cooling_down';
    default:
      return 'standby';
  }
}
