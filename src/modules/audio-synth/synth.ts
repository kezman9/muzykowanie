export const midiToFreq = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/**
 * Szarpnięta struna metodą Karplusa-Stronga. Bufor ma całkowity okres,
 * więc dokładną wysokość daje `rate` przy odtwarzaniu.
 */
export function pluckString(freq: number, sampleRate: number, seconds = 2.2): { data: Float32Array<ArrayBuffer>; rate: number } {
  const period = Math.max(2, Math.round(sampleRate / freq - 0.5));
  const data = new Float32Array(Math.floor(sampleRate * seconds));
  let previous = 0;
  for (let i = 0; i < period; i++) {
    previous = 0.5 * previous + 0.5 * (Math.random() * 2 - 1);
    data[i] = previous;
  }
  // Wyższe struny gasną szybciej, jak w prawdziwej gitarze.
  const damping = Math.pow(0.001, 1 / (freq * seconds * 0.9));
  for (let i = period; i < data.length; i++) {
    data[i] = damping * 0.5 * (data[i - period]! + data[Math.max(0, i - period - 1)]!);
  }
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const fade = Math.floor(sampleRate * 0.05);
  for (let i = 0; i < data.length; i++) {
    data[i] = (data[i]! / (peak || 1)) * Math.min(1, (data.length - i) / fade);
  }
  return { data, rate: (freq * (period + 0.5)) / sampleRate };
}
