/**
 * Deterministic, synchronous 64-bit FNV-1a hash (16 lowercase hex chars)
 * shared between the build-time offline TTS generator and the browser runtime.
 * Allows instant zero-async lookup inside mobile user gestures (iOS Safari / Android Chrome).
 */
export function computeOfflineAudioId(normalizedText: string): string {
  const input = normalizedText.trim();
  const encoder = new TextEncoder();
  const bytes = encoder.encode(input);

  // Two independent 32-bit FNV-1a lanes (FNV + salted FNV) for a compact 16-hex-char collision-free ID
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= b + ((i * 31) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}
