/**
 * STPL: the binary stipple-point format shared by the offline stipple script and the WebGL stage.
 * Little-endian. Bytes 0-3 "STPL", u32 version (1), u32 count, f32 aspect (width / height),
 * then count × [x, y, r] as f32, with x, y in [0, 1] and r = dot radius / image width.
 */
export interface PointSet {
  count: number;
  aspect: number;
  data: Float32Array;
}

export class PointsFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PointsFormatError";
  }
}

const MAGIC = [0x53, 0x54, 0x50, 0x4c]; // "STPL"
const VERSION = 1;
const HEADER = 16;

export function encodePoints(set: PointSet): ArrayBuffer {
  const buf = new ArrayBuffer(HEADER + set.count * 12);
  const view = new DataView(buf);
  MAGIC.forEach((b, i) => view.setUint8(i, b));
  view.setUint32(4, VERSION, true);
  view.setUint32(8, set.count, true);
  view.setFloat32(12, set.aspect, true);
  for (let i = 0; i < set.count * 3; i++) view.setFloat32(HEADER + i * 4, set.data[i], true);
  return buf;
}

export function decodePoints(buf: ArrayBuffer): PointSet {
  if (buf.byteLength < HEADER) throw new PointsFormatError(`buffer too short (${buf.byteLength} bytes)`);
  const view = new DataView(buf);
  if (MAGIC.some((b, i) => view.getUint8(i) !== b)) throw new PointsFormatError("bad magic, expected STPL");
  const version = view.getUint32(4, true);
  if (version !== VERSION) throw new PointsFormatError(`unsupported version ${version}`);
  const count = view.getUint32(8, true);
  if (buf.byteLength !== HEADER + count * 12) {
    throw new PointsFormatError(`length ${buf.byteLength} does not match ${count} points`);
  }
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) data[i] = view.getFloat32(HEADER + i * 4, true);
  return { count, aspect: view.getFloat32(12, true), data };
}
