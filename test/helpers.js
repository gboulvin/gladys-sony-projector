import { setTransport } from '../src/sdcp.js';

// A projector answer: header, community, OK, item, length, data.
export const answer = (item, data = []) =>
  Buffer.concat([
    Buffer.from([0x02, 0x0a]),
    Buffer.from('SONY'),
    Buffer.from([1, item >> 8, item & 0xff, data.length]),
    Buffer.from(data),
  ]);

/** Fake projector: `projector.status` is its power status, `projector.down` cuts it. */
export function fakeProjector(status = 0) {
  const projector = { status, down: false, requests: [] };
  setTransport(async (target, request) => {
    projector.requests.push(request);
    if (projector.down) {
      throw new Error('connect ECONNREFUSED');
    }
    if (request[6] === 0x00) {
      // set power: on -> warming up, standby -> cooling down
      projector.status = request[request.length - 1] === 1 ? 1 : 4;
      return answer(0x0130);
    }
    return answer(0x0102, [0, projector.status]);
  });
  return projector;
}
