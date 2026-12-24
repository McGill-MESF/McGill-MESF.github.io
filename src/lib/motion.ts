// Motion. Without JavaScript, or with reduced motion on, everything is simply visible and still.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // 1. Content below the first screen arrives once, as it is reached: text rises, headings rise word by word, photos are unveiled, numbers count up.
  const TEXT = '.proof li, .beside > :not(figure), .split > *, .arm, .event-cards > li, .person, .ways > li, .goals > li, .options > li, .terms > div, .firm-grid > li, .features > *, .fits > li, .paper, .band > .stack > *, .example > :not(figure)';
  const HEADINGS = 'main h2';
  const PHOTOS = 'picture:has(> .event-photo), picture:has(> .portrait), div.portrait';
  const below = (el: Element) => el.getBoundingClientRect().top >= innerHeight;

  // What to play when a watched element comes into view.
  const plays = new Map<Element, ((delay: number) => void)[]>();
  const watch = (el: Element, play: (delay: number) => void) => plays.set(el, [...(plays.get(el) ?? []), play]);

  document.querySelectorAll<HTMLElement>(TEXT).forEach((el) => {
    if (!below(el) || el.parentElement?.closest('.reveal')) return;
    el.classList.add('reveal');
    watch(el, (delay) => {
      el.style.setProperty('--delay', `${delay}ms`);
      el.classList.add('is-in');
      setTimeout(() => el.classList.remove('reveal', 'is-in'), delay + 1300);
    });
  });
  document.querySelectorAll<HTMLElement>(PHOTOS).forEach((el) => {
    if (!below(el)) return;
    el.classList.add('veil');
    watch(el, (delay) => {
      el.style.setProperty('--delay', `${delay}ms`);
      el.classList.add('is-in');
      setTimeout(() => el.classList.remove('veil', 'is-in'), delay + 2200);
    });
  });
  document.querySelectorAll<HTMLElement>(HEADINGS).forEach((el) => {
    if (!below(el) || el.childElementCount > 0) return;
    const text = el.textContent!.trim();
    const words = text.split(/\s+/);
    el.replaceChildren(...words.flatMap((word, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'word';
      inner.style.setProperty('--i', String(i));
      inner.textContent = word;
      outer.append(inner);
      return i ? [' ', outer] : [outer];
    }));
    el.classList.add('words', 'is-waiting');
    watch(el, () => {
      el.classList.replace('is-waiting', 'is-rising');
      setTimeout(() => {
        el.textContent = text;
        el.classList.remove('words', 'is-rising');
      }, 1200 + words.length * 60);
    });
  });

  // The homepage numbers count up from 1. Screen readers get the final number throughout.
  document.querySelectorAll<HTMLElement>('.proof strong').forEach((el) => {
    const text = el.textContent!.trim();
    const [, digits] = text.match(/^(\d+)(.*)$/) ?? [];
    if (!digits) return;
    const target = Number(digits);
    const count = document.createElement('span');
    const final = document.createElement('span');
    count.ariaHidden = 'true';
    count.textContent = '1';
    final.className = 'sr';
    final.textContent = text;
    el.replaceChildren(count, final);
    const play = (delay: number) => {
      const LENGTH = 700 + 260 * Math.log2(target); // 2 takes about 1 second, 80 about 2.3
      const began = performance.now() + delay + 150;
      const frame = (now: number) => {
        const t = Math.min(Math.max(now - began, 0) / LENGTH, 1);
        if (t === 1) return void (el.textContent = text);
        count.textContent = String(Math.min(target, 1 + Math.floor((1 - (1 - t) ** 2) * target)));
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    if (below(el)) watch(el, play);
    else play(0);
  });

  document.querySelectorAll<HTMLElement>('.chart, .wall, .drawn').forEach((el) => {
    if (!below(el)) return;
    el.classList.add('is-waiting');
    watch(el, () => {
      el.classList.replace('is-waiting', 'is-rising');
      setTimeout(() => el.classList.remove('is-rising'), 3000);
    });
  });

  const seen = new IntersectionObserver((entries) => {
    let step = 0;
    for (const e of entries) {
      // Also show anything already scrolled past, for example after following a link to a section.
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
      const delay = Math.min(step++, 4) * 110;
      plays.get(e.target)?.forEach((play) => play(delay));
      seen.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  plays.forEach((_, el) => seen.observe(el));

  // 2. The Python example types itself once it is in view. The whole text stays in the page, so the box keeps its size
  //    and screen readers can read all of it. A click, or reaching it with the keyboard, finishes it at once.
  const box = document.querySelector<HTMLElement>('.code');
  const code = box?.querySelector('code');
  if (box && code) {
    const text = code.textContent!;
    const typed = document.createElement('span');
    const caret = document.createElement('span');
    const rest = document.createElement('span');
    caret.className = 'caret';
    rest.className = 'untyped';
    rest.textContent = text;
    code.replaceChildren(typed, caret, rest);

    // When each character appears, in milliseconds: a slightly uneven rhythm, with a pause after each line and before the answer.
    let clock = 500;
    const times = [...text].map((char, i) => {
      if (char === '#') clock += 700;
      clock += char === ' ' && text[i - 1] === ' ' ? 4 : 13 + ((i * 7919) % 17);
      const at = clock;
      if (char === '\n') clock += 170;
      return at;
    });
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      typed.textContent = text;
      rest.remove();
      caret.classList.add('is-idle');
      setTimeout(() => (code.textContent = text), 3200);
    };
    const type = () => {
      const began = performance.now();
      let shown = 0;
      const frame = (now: number) => {
        if (done) return;
        const before = shown;
        while (shown < times.length && times[shown]! <= now - began) shown++;
        if (shown === times.length) return finish();
        if (shown !== before) {
          typed.textContent = text.slice(0, shown);
          rest.textContent = text.slice(shown);
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    new IntersectionObserver((entries, self) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      self.disconnect();
      type();
    }, { threshold: 0.4 }).observe(box);
    box.addEventListener('pointerdown', finish);
    box.addEventListener('focus', finish);
  }

  // 3. Each dot travels once around its orbit when the diagram appears, and again when its arm is pointed at.
  const LAP = 4200;
  const orbits = document.querySelector('.orbits');
  const laps = [...(orbits?.querySelectorAll<SVGGElement>('.orbit') ?? [])].map((orbit) => {
    const dot = orbit.querySelector('circle')!;
    const tilt = (Number(orbit.dataset.tilt) * Math.PI) / 180;
    const start = Number(orbit.dataset.start) * Math.PI;
    const direction = tilt > 0 ? 1 : -1;
    let running = false;
    return () => {
      if (running) return;
      running = true;
      const began = performance.now();
      const frame = (now: number) => {
        const t = Math.min(Math.max(now - began, 0) / LAP, 1);
        const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        const angle = start + direction * eased * 2 * Math.PI;
        const x = 215 * Math.cos(angle);
        const y = 82 * Math.sin(angle);
        dot.setAttribute('cx', String(260 + x * Math.cos(tilt) - y * Math.sin(tilt)));
        dot.setAttribute('cy', String(220 + x * Math.sin(tilt) + y * Math.cos(tilt)));
        if (t < 1) requestAnimationFrame(frame);
        else running = false;
      };
      requestAnimationFrame(frame);
    };
  });
  if (orbits) {
    if (below(orbits)) orbits.classList.add('is-waiting');
    new IntersectionObserver((entries, self) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      orbits.classList.replace('is-waiting', 'is-rising');
      laps.forEach((go) => go());
      self.disconnect();
    }, { threshold: 0.5 }).observe(orbits);
    document.querySelectorAll('.arms-grid .arm').forEach((arm, i) => {
      arm.addEventListener('pointerenter', () => laps[i]?.());
      arm.addEventListener('focusin', () => laps[i]?.());
    });
  }
}
