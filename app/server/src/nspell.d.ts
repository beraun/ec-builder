// Tipado mínimo de nspell (el paquete no publica tipos propios):
// solo las dos operaciones que usa el motor ortográfico.
declare module "nspell" {
  interface NspellInstance {
    correct(word: string): boolean;
    suggest(word: string): string[];
  }
  function nspell(
    aff: string | Uint8Array,
    dic?: string | Uint8Array,
  ): NspellInstance;
  export default nspell;
}
