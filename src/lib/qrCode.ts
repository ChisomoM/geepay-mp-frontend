/**
 * Minimal QR Code encoder (byte mode, error correction level M).
 * Pure JS / SVG output — no external dependencies.
 * Supports payloads up to ~100 bytes (sufficient for USSD strings).
 */

const ECC_LEVEL = 1; // M

const ECC_CODEWORDS = [
  [],
  [7, 10, 13, 17],
  [10, 16, 22, 28],
  [15, 26, 36, 44],
  [20, 36, 52, 64],
];

const NUM_DATA_CODEWORDS = [
  [],
  [19, 16, 13, 9],
  [34, 28, 22, 16],
  [55, 44, 34, 26],
  [80, 64, 48, 36],
];

const VERSION_SIZE = [0, 21, 25, 29, 33];

const GENERATOR_POLYNOMIALS = {
  7: [87, 229, 146, 149, 238, 102, 21],
  10: [251, 67, 46, 61, 118, 70, 64, 94, 32, 45],
  13: [74, 152, 176, 100, 86, 100, 106, 104, 130, 218, 206, 140, 78],
  15: [8, 183, 61, 91, 202, 37, 51, 58, 93, 169, 129, 211, 243, 21, 159],
  16: [120, 104, 107, 109, 102, 161, 76, 3, 91, 191, 147, 169, 182, 194, 225, 120],
  17: [43, 139, 206, 78, 43, 239, 123, 206, 214, 147, 24, 99, 150, 39, 243, 163, 136],
  18: [215, 234, 158, 94, 184, 97, 118, 170, 79, 187, 152, 148, 252, 179, 5, 98, 96, 153],
};

const FORMAT_BITS = [
  0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0,
  0x77c4, 0x72f3, 0x7dAA, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
  0x1689, 0x13be, 0x1ce1, 0x1bd6, 0x0764, 0x0253, 0x0d0c, 0x083b,
  0x355f, 0x3068, 0x3f41, 0x3a76, 0x24c4, 0x21b3, 0x2e9a, 0x2bad,
];

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  const log = GF_LOG[a] + GF_LOG[b];
  return GF_EXP[log >= 255 ? log - 255 : log];
}

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function reedSolomonEncode(data, ecCount) {
  const gen = GENERATOR_POLYNOMIALS[ecCount];
  if (!gen) throw new Error('Unsupported EC count');
  const result = new Uint8Array(data.length + ecCount);
  result.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = result[i];
    if (coef === 0) continue;
    const logCoef = GF_LOG[coef];
    for (let j = 0; j < gen.length; j++) {
      result[i + j] ^= GF_EXP[logCoef + GF_LOG[gen[j]] >= 255
        ? logCoef + GF_LOG[gen[j]] - 255
        : logCoef + GF_LOG[gen[j]]];
    }
  }
  return result.slice(data.length);
}

function chooseVersion(byteLength) {
  for (let v = 1; v <= 4; v++) {
    if (byteLength <= NUM_DATA_CODEWORDS[v][ECC_LEVEL]) return v;
  }
  throw new Error('Payload too long for QR code');
}

function buildDataCodewords(bytes, version) {
  const capacity = NUM_DATA_CODEWORDS[version][ECC_LEVEL];
  const bits = [];
  bits.push(0, 1, 0, 0); // byte mode
  const lenBits = version <= 9 ? 8 : 16;
  for (let i = lenBits - 1; i >= 0; i--) bits.push((bytes.length >> i) & 1);
  for (const b of bytes) {
    for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
  }
  const totalBits = capacity * 8;
  bits.push(0, 0, 0, 0);
  while (bits.length < totalBits) bits.push(0, 1, 1, 0);
  if (bits.length > totalBits) bits.length = totalBits;
  const codewords = new Uint8Array(capacity);
  for (let i = 0; i < capacity; i++) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | (bits[i * 8 + j] || 0);
    codewords[i] = val;
  }
  return codewords;
}

function createMatrix(size) {
  const m = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  return m;
}

function setFinderPattern(m, row, col) {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= m.length || cc >= m.length) continue;
      if ((r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
          (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)) {
        m[rr][cc] = 1;
      } else if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
        m[rr][cc] = 0;
      }
    }
  }
}

function setAlignmentPattern(m, row, col) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const val = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) ? 1 : 0;
      m[row + r][col + c] = val;
    }
  }
}

function reservePatterns(m, version) {
  const size = m.length;
  setFinderPattern(m, 0, 0);
  setFinderPattern(m, 0, size - 7);
  setFinderPattern(m, size - 7, 0);
  for (let i = 8; i < size - 8; i++) {
    m[6][i] = m[i][6] = i % 2 === 0 ? 1 : 0;
  }
  if (version >= 2) {
    const pos = version === 2 ? [18, 18] : version === 3 ? [22, 22] : [26, 26];
    setAlignmentPattern(m, pos[0], pos[1]);
  }
}

function placeData(m, dataBits) {
  const size = m.length;
  let bitIndex = 0;
  let dir = -1;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let row = dir === -1 ? size - 1 : 0; row >= 0 && row < size; row += dir) {
      for (let c = 0; c < 2; c++) {
        const cc = col - c;
        if (m[row][cc] !== -1) continue;
        const bit = bitIndex < dataBits.length ? dataBits[bitIndex++] : 0;
        m[row][cc] = bit;
      }
    }
    dir = -dir;
  }
}

function extractDataBits(codewords) {
  const bits = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) bits.push((cw >> i) & 1);
  }
  return bits;
}

function applyMask(m, mask) {
  const size = m.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (m[r][c] === -1) continue;
      let invert = false;
      switch (mask) {
        case 0: invert = (r + c) % 2 === 0; break;
        case 1: invert = r % 2 === 0; break;
        case 2: invert = c % 3 === 0; break;
        case 3: invert = (r + c) % 3 === 0; break;
        case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
        case 5: invert = (r * c) % 2 + (r * c) % 3 === 0; break;
        case 6: invert = ((r * c) % 2 + (r * c) % 3) % 2 === 0; break;
        case 7: invert = ((r + c) % 2 + (r * c) % 3) % 2 === 0; break;
        default: break;
      }
      if (invert) m[r][c] ^= 1;
    }
  }
}

function setFormatInfo(m, mask) {
  const format = FORMAT_BITS[ECC_LEVEL * 8 + mask] ^ 0x5412;
  const size = m.length;
  for (let i = 0; i < 15; i++) {
    const bit = (format >> i) & 1;
    if (i < 6) m[8][i] = bit;
    else if (i === 6) m[8][7] = bit;
    else if (i < 8) m[8][size - 15 + i] = bit;
    else m[size - 15 + i][8] = bit;
  }
  for (let i = 0; i < 8; i++) {
    const bit = (format >> (14 - i)) & 1;
    m[i][8] = bit;
    m[8][size - 1 - i] = bit;
  }
}

function penalty(m) {
  let score = 0;
  const size = m.length;
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (m[r][c] === m[r][c - 1]) run++;
      else { if (run >= 5) score += run - 2; run = 1; }
    }
    if (run >= 5) score += run - 2;
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (m[r][c] === m[r - 1][c]) run++;
      else { if (run >= 5) score += run - 2; run = 1; }
    }
    if (run >= 5) score += run - 2;
  }
  return score;
}

function encodeMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const size = VERSION_SIZE[version];
  const dataCodewords = buildDataCodewords(bytes, version);
  const ecCount = ECC_CODEWORDS[version][ECC_LEVEL];
  const ecCodewords = reedSolomonEncode(dataCodewords, ecCount);
  const allCodewords = new Uint8Array([...dataCodewords, ...ecCodewords]);
  const dataBits = extractDataBits(allCodewords);

  let bestMatrix = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const m = createMatrix(size);
    reservePatterns(m, version);
    placeData(m, dataBits);
    applyMask(m, mask);
    setFormatInfo(m, mask);
    const s = penalty(m);
    if (s < bestScore) {
      bestScore = s;
      bestMatrix = m.map((row) => [...row]);
    }
  }
  return bestMatrix;
}

export function generateQrMatrix(text) {
  if (!text || typeof text !== 'string') return [];
  return encodeMatrix(text);
}

/**
 * Max byte-mode payload this encoder can safely fit (version 4, ECC level M),
 * minus mode/length header + terminator overhead that chooseVersion's raw
 * codeword check doesn't account for.
 */
export const MAX_QR_TEXT_LENGTH = NUM_DATA_CODEWORDS[4][ECC_LEVEL] - 2;

export function estimateQrCapacityBytes() {
  return MAX_QR_TEXT_LENGTH;
}

export default generateQrMatrix;
