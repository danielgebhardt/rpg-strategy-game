/** Copying a game out of this device, and bringing one in. */
import { pack, unpack } from '../game/transfer';
import type { Game } from '../game/save';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { said } from './touch';
import { Win } from './window';

export async function sendOut(g: Game): Promise<void> {
  const text = await pack(g);
  const w = new Win('Copy this game', 'carry');
  const box = h('textarea');
  const note = h('p', 'note');
  box.readOnly = true;
  box.value = text;
  set(
    w.body,
    h('p', '', 'Copy the text or save it as a file. Then open the game on the other device, go to Load, and choose “Bring in a game”.'),
    box, note,
    h('div', 'row',
      button('btn main', async () => {
        try {
          await navigator.clipboard.writeText(text);
          sfx('ok');
          set(note, 'Copied.');
        } catch {
          box.focus();
          box.select();
          set(note, said('Press Ctrl+C or Cmd+C to copy it.', 'Press and hold the text to copy it.'));
        }
      }, 'Copy the text'),
      button('btn', () => {
        const a = h('a');
        a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
        a.download = 'ninth-bridge-save.txt';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
        set(note, 'Saved with your downloads.');
      }, 'Save as a file'),
    ),
  );
  await w.closed;
}

export function bringIn(): Promise<Game | null> {
  return new Promise((r) => {
    const w = new Win('Bring in a game', 'carry');
    let got: Game | null = null;
    const box = h('textarea');
    box.setAttribute('aria-label', 'The text of the game');
    const note = h('p', 'note');
    const file = h('input');
    file.type = 'file';
    file.accept = '.txt,text/plain';
    file.hidden = true;
    const take = async (s: string) => {
      got = await unpack(s);
      if (got) return w.close();
      sfx('no');
      set(note, 'That isn’t a whole game of The Ninth Bridge. Make sure that all of the text was copied.');
    };
    file.addEventListener('change', async () => {
      if (file.files?.[0]) await take(await file.files[0].text());
      file.value = '';
    });
    set(w.body, h('p', '', 'Paste the text from the other device, or choose the file you saved there.'), box, note, h('div', 'row', button('btn main', () => void take(box.value), 'Use this text'), button('btn', () => file.click(), 'Choose a file')), file);
    void w.closed.then(() => r(got));
  });
}
