declare module 'fft-js' {
  /** Radix-2 FFT, input must be power-of-2 length. Returns [[real, imag], ...] */
  export function fft(signal: number[]): [number, number][];
  /** Inverse FFT */
  export function ifft(phasors: [number, number][]): number[];
}
