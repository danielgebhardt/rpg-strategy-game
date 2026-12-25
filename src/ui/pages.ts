/** Settings and the pages that explain how to play: the same from the title, the camp and a battle. */
import { saveSettings, settings, type Settings } from '../game/settings';
import { sfx } from '../audio';
import { STATUS } from '../data/words';
import { button, h, set } from './dom';
import { Win } from './window';
import { canFull, goFull, isFull, leaveFull, said, touch } from './touch';

let changed: () => void = () => {};
export const onSettings = (f: () => void) => (changed = f);

export function openSettings() {
  const w = new Win('Settings', 'settings');
  const draw = () => {
    const row = (name: string, note: string, ...c: Node[]) => h('div', 'srow', h('div', '', h('b', '', name), h('small', '', note)), h('div', 'pick', c));
    const pick = <K extends keyof Settings>(k: K, opts: [Settings[K], string][]) =>
      opts.map(([v, label]) => button(`opt${settings[k] === v ? ' on' : ''}`, () => {
        settings[k] = v;
        saveSettings();
        sfx('ok');
        changed();
        draw();
      }, label));
    const vol: [number, string][] = [[0, 'Off'], [0.3, 'Low'], [0.6, 'Medium'], [1, 'High']];
    const near = (k: 'music' | 'sound') => {
      const v = vol.reduce((a, c) => (Math.abs(c[0] - settings[k]) < Math.abs(a[0] - settings[k]) ? c : a));
      settings[k] = v[0];
    };
    near('music');
    near('sound');
    set(
      w.body,
      row('Music', '', ...pick('music', vol)),
      row('Sounds', '', ...pick('sound', vol)),
      row('Battle speed', said('Also F during a battle', ''), ...pick('speed', [[1, '×1'], [2, '×2'], [4, '×4']])),
      row('Confirm orders', said('A second click before anyone attacks or uses a skill', 'A second tap before anyone walks, attacks or uses a skill'), ...pick('confirm', [[true, 'On'], [false, 'Off']])),
      row('Facing', 'At the end of a turn', ...pick('autoFace', [[false, 'I choose'], [true, 'Toward the danger']])),
      row('Text', 'How fast people talk', ...pick('text', [[40, 'Slow'], [60, 'Normal'], [120, 'Fast'], [0, 'At once']])),
      row('Screen shake', '', ...pick('shake', [[true, 'On'], [false, 'Off']])),
      row('Battery saver', said('Simpler picture, for a cooler and quieter laptop', 'Simpler picture, for a longer battery and a cooler phone'), ...pick('saver', [[false, 'Off'], [true, 'On']])),
      touch() && canFull() && row('Full screen', '', button(`opt${isFull() ? ' on' : ''}`, () => {
        if (isFull()) leaveFull();
        else void goFull();
        w.close();
      }, isFull() ? 'Leave' : 'Fill the screen')),
    );
  };
  draw();
}

const FINGERS: [string, string][] = [
  ['Tap', 'Show what would happen'], ['Tap again', 'Do it'], ['Hold a finger down', 'Read about a person, a tile or a button'], ['Tap a card', 'More about them, or less'],
  ['Drag', 'Move the view'], ['Two fingers, pinch', 'Closer, further away'], ['Two fingers, turn', 'Turn the view'], ['Back', 'One step back'],
];
const PAGES: [string, () => Node[]][] = [
  ['Turns', () => [
    h('p', '', 'Everyone acts when their turn comes, and fast people come around more often. The bar along the top shows who is next, about fourteen turns ahead.'),
    h('p', '', 'On a turn you can walk once and act once, in either order. Doing only one of them brings the next turn sooner. Doing neither brings it sooner still.'),
    h('p', '', 'While you choose an order, the bar shows what the order would do to it. A slow spell gets a place of its own: it lands when that place comes up.'),
  ]],
  ['Fighting', () => [
    h('p', '', 'Damage is never a surprise: the number you are shown is the number you get. Only whether a blow lands is left to chance.'),
    h('p', '', 'From the side a blow does 10% more, from behind 30% more, and nobody can dodge what comes from behind. The arrow on the ring at their feet shows which way someone is facing.'),
    h('p', '', 'Higher ground adds 8% a step, up to four steps, and lower ground takes it away. Bows also reach a tile further for every two steps.'),
    h('p', '', 'If a friend stands on the exact opposite side of the foe you hit up close, they join in with half a blow of their own. Foes do this too.'),
  ]],
  ['The ground', () => [
    h('p', '', 'Whoever is pushed down a ledge of two steps or more is hurt by the fall and loses time. The further down, the worse. Whoever is pushed into deep water is carried to the nearest bank, hurt, and loses time.'),
    h('p', '', 'Grass, wheat, bushes and hay burn, and fire spreads through wheat. Lamp oil explodes. Ice freezes water, and people can walk on it for a while. Lightning runs through water to whoever else stands in it.'),
    h('p', '', 'Crates, barrels, fences and stalls can be broken with any attack.'),
  ]],
  ['The Ledger', () => [
    h('p', '', 'Joss writes down everything that happens. Three times in a battle, he can strike out a line, and the battle goes back to the beginning of that turn as if none of it had happened. You can do this even after a battle is lost.'),
    h('p', '', 'Each battle also has three deeds. They are never needed to win. Each one pays a little extra.'),
  ]],
  ['Conditions', () => [h('div', 'grid2', Object.values(STATUS).map((s) => h('div', '', h('span', `st ${s.bad ? 'bad' : 'good'}`, s.icon, ' ', s.name), h('small', '', s.desc))))]],
  [said('Keys', 'Touch'), () => [
    h('div', 'keys2', (touch() ? FINGERS : [['Click', 'Walk, attack, choose'], ['Right click, Esc', 'One step back'], ['1 to 9', 'Attack and skills'], ['I', 'Items'], ['Space', 'End the turn'], ['Enter', 'Go ahead'], ['Z, Delete', 'Take the walk back'], ['Arrows', 'Move the cursor'], ['Tab', 'Next foe'], ['Q, E', 'Turn the view'], ['W A S D, drag', 'Move the view'], ['Wheel, + and −', 'Closer, further away'], ['C', 'Back to whose turn it is'], ['G', 'Show where foes can hit'], ['F', 'Battle speed'], ['T', 'Auto'], ['L', 'The Ledger']] as [string, string][]).flatMap(([k, t]) => [h('kbd', '', k), h('span', '', t)])),
  ]],
];
export function openHelp(first = 0) {
  const w = new Win('How to play', 'help');
  const draw = (i: number) => set(w.body, h('div', 'tabs', PAGES.map(([n], k) => button(`tab${k === i ? ' on' : ''}`, () => (sfx('tick'), draw(k)), n))), h('div', 'page', PAGES[i][1]()));
  draw(first);
}
