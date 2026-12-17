// Count kana timing units. Long vowels, moraic nasals and small っ each take
// a beat. Small glides and small vowels combine with the previous kana.
export function morae(text: string) {
  const beats: string[] = [];
  let joinable = false;
  for (const symbol of text.normalize("NFKC")) {
    if (!/[ぁ-んァ-ヴーゔ]/u.test(symbol)) {
      joinable = false;
      continue;
    }
    if (joinable && /[ゃゅょぁぃぅぇぉャュョァィゥェォ]/u.test(symbol)) {
      beats[beats.length - 1] += symbol;
      joinable = false;
    } else {
      beats.push(symbol);
      joinable = !/[んンっッー]/u.test(symbol);
    }
  }
  return beats;
}
export type Slice = { level: number; pitch: number };
export type Analysis = {
  duration: number;
  silence: number;
  pauses: number;
  frames: Slice[];
  median: number;
  peaks: boolean;
};
const step = 0.02;
const rate = 8000;
function estimate(buffer: Float32Array, start: number, end: number) {
  const minLag = 16,
    maxLag = Math.min(110, Math.floor((end - start) / 2));
  let prev = 0,
    prevprev = 0;
  for (let lag = minLag - 1; lag <= maxLag + 1; lag++) {
    let cross = 0,
      aa = 0,
      bb = 0;
    for (let j = start; j < end - lag; j++) {
      const a = buffer[j],
        b = buffer[j + lag];
      aa += a * a;
      bb += b * b;
      cross += a * b;
    }
    const c = cross / Math.sqrt(aa * bb || 1);
    if (prev > 0.72 && prev > c && prev >= prevprev && lag > minLag)
      return rate / (lag - 1);
    prevprev = prev;
    prev = c;
  }
  return 0;
}
export function analyze(samples: Float32Array, sampleRate: number): Analysis {
  const length = Math.min(
    160000,
    Math.floor((samples.length * rate) / sampleRate),
  );
  const buffer = new Float32Array(length);
  let clipped = 0;
  for (let i = 0; i < length; i++) {
    const pos = Math.floor((i * sampleRate) / rate);
    const end = Math.min(
      samples.length,
      Math.max(pos + 1, Math.floor(((i + 1) * sampleRate) / rate)),
    );
    let sum = 0;
    for (let n = pos; n < end; n++) sum += samples[n];
    buffer[i] = sum / (end - pos);
    if (Math.abs(buffer[i]) > 0.995) clipped++;
  }
  const frames: Slice[] = [];
  const hop = rate * step;
  for (let i = 0; i < length; i += hop) {
    let sum = 0;
    const end = Math.min(length, i + hop);
    for (let j = i; j < end; j++) sum += buffer[j] * buffer[j];
    frames.push({ level: Math.sqrt(sum / (end - i)), pitch: 0 });
  }
  const peak = Math.max(0, ...frames.map((s) => s.level));
  const floor = Math.max(0.006, peak * 0.065);
  let first = -1,
    last = -1,
    silence = 0,
    pauses = 0;
  const pitches: number[] = [];
  frames.forEach((s, i) => {
    if (s.level < floor) return;
    if (first < 0) first = i;
    if (last >= 0 && i - last - 1 >= 10) {
      silence += (i - last - 1) * step;
      pauses++;
    }
    last = i;
    s.pitch = estimate(
      buffer,
      Math.max(0, i * hop - hop),
      Math.min(length, (i + 2) * hop),
    );
    if (s.pitch) pitches.push(s.pitch);
  });
  pitches.sort((a, b) => a - b);
  const median = pitches[Math.floor(pitches.length / 2)] ?? 0;
  return {
    frames: last < 0 ? [] : frames.slice(first, last + 1),
    duration: last < 0 ? 0 : (last - first + 1) * step,
    silence,
    pauses,
    median,
    peaks: clipped > length * 0.01,
  };
}
export function chart(info: Analysis) {
  const peak = Math.max(0.001, ...info.frames.map((f) => f.level));
  const volume: string[] = [],
    pitch: string[] = [];
  let connected = false;
  info.frames.forEach((s, i) => {
    const x = ((i / Math.max(1, info.frames.length - 1)) * 500).toFixed(2);
    volume.push("M" + x + " 110V" + (110 - (45 * s.level) / peak).toFixed(1));
    if (s.pitch && info.median) {
      const value = 12 * Math.log2(s.pitch / info.median);
      pitch.push(
        (connected ? "L" : "M") +
          x +
          " " +
          (40 - Math.max(-10, Math.min(10, value)) * 3).toFixed(2),
      );
      connected = true;
    } else connected = false;
  });
  return { volume: volume.join(" "), pitch: pitch.join(" ") };
}
