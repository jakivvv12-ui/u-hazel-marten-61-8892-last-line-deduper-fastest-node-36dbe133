import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const b = readFileSync(inDir + '/' + name);
const len = b.length;

if (len === 0) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', b);
} else {
  // Backward scan: the first time a line is seen from the end is its last
  // occurrence. Lines are hashed (FNV-1a over the reversed bytes, so the
  // scan and the hash are one pass) into an open-addressing table; a hash
  // match is always verified byte for byte before a line is dropped.
  let cap = 1024;
  while (cap < len / 3) cap <<= 1;
  let mask = cap - 1;
  let mask2 = mask * 2 + 1;
  let tab = new Int32Array(cap * 2).fill(-1); // [line start, hash]
  let keptCap = Math.max(1024, len >> 2);
  let keptS = new Int32Array(keptCap);
  let kept = 0;
  let h = 0x811c9dc5 | 0;
  let lineEnd = len - 1; // index of the LF ending the current line
  for (let i = len - 2; i >= -1; i--) {
    const c = i >= 0 ? b[i] : 10;
    if (c !== 10) {
      h = Math.imul(h ^ c, 0x01000193);
      continue;
    }
    const start = i + 1;
    const l = lineEnd - start;
    const hh = (h ^ l) | 0;
    let idx = (hh & mask) * 2;
    for (;;) {
      const s = tab[idx];
      if (s === -1) {
        tab[idx] = start;
        tab[idx + 1] = hh;
        if (kept === keptCap) {
          const ns = new Int32Array(keptCap * 2);
          ns.set(keptS);
          keptS = ns;
          keptCap *= 2;
        }
        keptS[kept++] = start;
        if (kept > cap * 0.7) {
          // More distinct lines than the sizing guessed: rehash into a
          // table twice as large so probing stays short and finite.
          const old = tab;
          cap <<= 1;
          mask = cap - 1;
          mask2 = mask * 2 + 1;
          tab = new Int32Array(cap * 2).fill(-1);
          for (let k = 0; k < old.length; k += 2) {
            if (old[k] === -1) continue;
            let j = (old[k + 1] & mask) * 2;
            while (tab[j] !== -1) j = (j + 2) & mask2;
            tab[j] = old[k];
            tab[j + 1] = old[k + 1];
          }
        }
        break;
      }
      if (tab[idx + 1] === hh) {
        let eq = true;
        for (let j = 0; j < l; j++) {
          if (b[s + j] !== b[start + j]) { eq = false; break; }
        }
        if (eq && b[s + l] === 10) break; // seen later: drop this copy
      }
      idx = (idx + 2) & mask2;
    }
    lineEnd = i;
    h = 0x811c9dc5 | 0;
  }
  const out = Buffer.allocUnsafe(len);
  let pos = 0;
  for (let i = kept - 1; i >= 0; i--) {
    let j = keptS[i];
    for (;;) {
      const c = b[j++];
      out[pos++] = c;
      if (c === 10) break;
    }
  }
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, pos));
}
