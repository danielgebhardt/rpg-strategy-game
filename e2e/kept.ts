/** Battles kept in the middle, as an older version of the game wrote them (`e2e/kept/`), are opened, taken back a turn and played to their end; and one that can't be read leads back to camp. npx tsx e2e/kept.ts [file]... */
import { readdirSync, readFileSync } from 'node:fs';
import { open } from '../tools/lib';

const need = (ok: unknown, what: string, more = '') => {
  if (!ok) throw new Error(`${what} ${more}`);
  console.log(`ok  ${what}`);
};
const load = async (text: string) => {
  const s = await open({ storage: { 'ninthbridge.save.auto.v1': text, 'ninthbridge.settings.v1': JSON.stringify({ speed: 4, text: 0 }) } });
  await s.run(300);
  await s.page.click('text=Continue');
  const look = () =>
    s.page.evaluate(() => {
      const f = (window as any).__nb.app.fight;
      return { fight: !!f?.b, mode: f?.state?.mode ?? '', over: f?.b?.over ?? null, turn: f?.b?.turn ?? 0, strikes: f?.b?.strikes ?? 0, talk: document.body.classList.contains('talking'), win: document.querySelector('.win')?.className ?? '', camp: !!document.querySelector('.camp') };
    });
  const until = async (ok: (q: Awaited<ReturnType<typeof look>>) => boolean, tries = 300) => {
    for (let i = 0; i < tries; i++) {
      const q = await look();
      if (ok(q)) return q;
      // an old save is told what has happened so far
      if (q.talk || q.win.includes('said')) await s.page.keyboard.press('Escape');
      await s.run(900, 60, false);
    }
    throw new Error(`never happened: ${JSON.stringify(await look())}\n${s.errors.join('\n')}`);
  };
  return { ...s, look, until };
};
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('e2e/kept').map((f) => `e2e/kept/${f}`);
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const id = f.replace(/.*\/|\.json/g, '');
  const s = await load(text);
  try {
    const a = await s.until((q) => q.mode === 'idle');
    const b = await s.page.evaluate(() => JSON.parse(localStorage.getItem('ninthbridge.save.auto.v1')!).fight?.id);
    need(b, `${id}: the battle goes on`);
    await s.page.keyboard.press('l');
    await s.page.locator('.strikeb').first().click();
    await s.page.locator('.strikeb').first().click();
    const c = await s.until((q) => q.mode === 'idle' && q.strikes === a.strikes - 1);
    need(c.turn <= a.turn, `${id}: a turn of the older version is taken back`);
    if (f === files[0]) {
      const at = await s.page.evaluate(() => (window as any).__nb.app.fight.b.active);
      await s.page.keyboard.press('Escape');
      await s.page.click('text=Save and go to the title');
      await s.page.click('.ask .btn.main');
      for (let i = 0; i < 40 && !(await s.page.isVisible('.tmenu')); i++) await s.run(200), await s.page.waitForTimeout(50);
      await s.page.click('text=Continue');
      const d = await s.until((q) => q.mode === 'idle');
      need(d.strikes === c.strikes && (await s.page.evaluate(() => (window as any).__nb.app.fight.b.active)) === at, `${id}: left for the title and taken up again at the same turn`);
    }
    await s.page.keyboard.press('t');
    const z = await s.until((q) => !!q.over || !!q.win);
    need(z.over, `${id}: and it is played to its end`, JSON.stringify(z));
    need(!s.errors.length, `${id}: no errors`, s.errors[0]);
  } finally {
    await s.stop();
  }
}
const g = JSON.parse(readFileSync(files[0], 'utf8'));
g.fight.b.units = [];
const s = await load(JSON.stringify(g));
try {
  const q = await s.until((q) => q.win.includes('ask'), 20);
  need(q, 'a battle that can’t be read says so');
  await s.page.click('.win .btn.main');
  await s.until((q) => q.camp || q.mode === 'deploy', 40);
  need(true, 'and the game goes on before it');
} finally {
  await s.stop();
}
