// A biblioteca AOS (animações on-scroll) não publica tipos; declaração mínima do que usamos.
declare module 'aos' {
  interface AosOptions {
    duration?: number;
    once?: boolean;
    easing?: string;
    delay?: number;
    offset?: number;
  }
  const AOS: {
    init(options?: AosOptions): void;
    refresh(): void;
  };
  export default AOS;
}
