/** A game as a piece of text, to take it from the phone to the laptop or back: packed, so that it fits in a message. */
import { mend, type Game } from './save';

/** the first letters say whose game it is */
const MARK = 'NINTH1.';

async function through(bytes: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());
}
/** Of a battle in the middle only the last few turns of the Ledger can be gone back to: with all of them the text would be far too long. */
const KEPT = 4;
export async function pack(g: Game): Promise<string> {
  const slim = g.fight ? { ...g, fight: { ...g.fight, book: g.fight.book.map((e, i) => (i < g.fight!.book.length - KEPT ? { ...e, snap: undefined } : e)) } } : g;
  const small = await through(new TextEncoder().encode(JSON.stringify(slim)), new CompressionStream('deflate-raw'));
  let s = '';
  for (const b of small) s += String.fromCharCode(b);
  return `${MARK}${btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')}~`;
}
/** The game in the text, or null if there is none. Line breaks and words that a messenger put around it don't matter. */
export async function unpack(text: string): Promise<Game | null> {
  const code = text.replace(/\s+/g, '').split(MARK)[1]?.match(/^([\w-]+)~/)?.[1];
  if (!code) return null;
  try {
    const raw = atob(code.replaceAll('-', '+').replaceAll('_', '/'));
    return mend(JSON.parse(new TextDecoder().decode(await through(Uint8Array.from(raw, (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw')))));
  } catch {
    return null;
  }
}
