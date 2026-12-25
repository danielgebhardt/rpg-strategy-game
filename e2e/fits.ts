/** What doesn't fit a phone: nothing may stick out of the screen, have its words cut, or be too small to press. */
import type { Page } from 'playwright';

export const misfits = (p: Page) =>
  p.evaluate(() => {
    const out: string[] = [];
    const wins = [...document.querySelectorAll('.win')];
    // only the page on top can be pressed
    for (const e of (wins.at(-1) ?? document).querySelectorAll<HTMLElement>('button, .card.on, .strip, .goalbox, .wbody, .talk.on .sheet')) {
      const r = e.getBoundingClientRect();
      if (!r.width || getComputedStyle(e).visibility === 'hidden' || e.closest('.card.open')) continue;
      const name = `${e.className} "${e.textContent?.slice(0, 20)}" ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`;
      // what is further down a list is reached by scrolling
      let long: HTMLElement | null = e.parentElement;
      while (long && !/auto|scroll/.test(getComputedStyle(long).overflowY)) long = long.parentElement;
      if (r.left < -1 || r.right > innerWidth + 1 || (!long && (r.top < -1 || r.bottom > innerHeight + 1))) out.push(`off the screen: ${name}`);
      if (e.tagName !== 'BUTTON') continue;
      if (r.height < 36 || r.width < 36) out.push(`too small: ${name}`);
      if (e.scrollWidth > e.clientWidth + 1) out.push(`text cut: ${name}`);
    }
    return out;
  });
