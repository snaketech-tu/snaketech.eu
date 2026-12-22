'use strict';
{
  const $ = (selector) => document.querySelector(selector);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  /** Animates an element and resolves when it is done. Visitors who asked for calm get the end state. */
  const move = (el, frames, options) => {
    const animation = el.animate(frames, {
      fill: 'both',
      easing: 'ease-out',
      ...options,
      ...(calm && { duration: 1, delay: 0 }),
    });
    return animation.finished.catch(() => {});
  };

  const envelope = $('#envelope');
  const letter = $('#letter');
  const stage = $('.stage');
  const paper = $('.text');
  const next = $('#next');
  const again = $('#again');
  const wish = $('#wish');
  const air = $('#air');
  const pictures = $('#pictures');
  const me = $('#hopMe');
  const her = $('#hopHer');
  const gate = $('#gate');
  const password = $('#password');
  const hint = $('#hint');
  let says = [];
  let shown = 0;
  let busy = false;

  // Hands the focus on for keyboard users only: Safari would draw a ring after a tap, too.
  let keyboard = false;
  addEventListener(
    'keydown',
    (event) => {
      keyboard = true;
      // a held key must not rush through the letter
      if (event.repeat && event.key === 'Enter' && event.target.closest?.('button')) {
        event.preventDefault();
      }
    },
    true,
  );
  addEventListener('pointerdown', () => (keyboard = false), true);
  const focusOn = (el) => keyboard && el.focus({ preventScroll: true });

  // ---------- pictures ----------
  // { src, w, h, cut: already cut out (1) or with a background (0), drawing: variants share a name }
  let PICTURES = []; // filled by unlock()

  /** Decodes the pictures one after the other while she reads, so the finale never waits. */
  async function preload() {
    for (const { src } of PICTURES) {
      const img = new Image();
      img.src = src;
      await img.decode().catch(() => {});
    }
  }

  // ---------- small things in the air ----------
  const HEARTS = ['💙', '💗', '💕', '💖', '🤍', '💜', '❤️', '💞'];

  function emoji(char, size) {
    const el = document.createElement('span');
    el.className = 'emoji';
    el.textContent = char;
    el.style.fontSize = `${size}px`;
    air.append(el);
    return el;
  }

  /** A handful of hearts jumping out of a point. */
  function burst(x, y, count, reach = 120) {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      const size = rand(16, 32);
      const el = emoji(pick(HEARTS), size);
      const angle = (i / count) * Math.PI * 2 + rand(-0.4, 0.4);
      const far = reach * rand(0.6, 1.2);
      const at = (dx, dy, more) =>
        `translate(${x - size / 2 + dx}px,${y - size / 2 + dy}px) ${more}`;
      const dx = Math.cos(angle) * far;
      const dy = Math.sin(angle) * far;
      move(
        el,
        [
          { transform: at(0, 0, 'scale(.2)'), opacity: 1 },
          { transform: at(dx, dy - 20, 'scale(1.1)'), opacity: 1, offset: 0.55 },
          { transform: at(dx * 1.1, dy + 40, `scale(.7) rotate(${rand(-60, 60)}deg)`), opacity: 0 },
        ],
        { duration: rand(800, 1250), easing: 'cubic-bezier(.2,.8,.4,1)' },
      ).then(() => el.remove());
    }
  }
  const centre = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };

  /** One heart wandering across the whole screen on a wavy path. */
  function flyHeart() {
    const size = rand(22, 50);
    const el = emoji(pick(HEARTS), size);
    const W = innerWidth;
    const H = innerHeight;
    if (calm) {
      el.style.transform = `translate(${rand(0, W - size)}px,${rand(0, H - size)}px)`;
      const fade = el.animate({ opacity: [0, 1, 1, 0] }, { duration: 5000 });
      fade.finished.then(() => el.remove());
      return;
    }
    // from any side to the opposite one, mostly upwards
    const from = pick(['left', 'right', 'bottom', 'bottom']);
    const [x0, y0, x1, y1] =
      from === 'left'
        ? [-60, rand(H * 0.3, H), W + 60, rand(-H * 0.2, H * 0.7)]
        : from === 'right'
          ? [W + 60, rand(H * 0.3, H), -60, rand(-H * 0.2, H * 0.7)]
          : [rand(0, W), H + 60, rand(0, W), -70];
    const length = Math.hypot(x1 - x0, y1 - y0);
    const [nx, ny] = [-(y1 - y0) / length, (x1 - x0) / length];
    const waves = rand(1, 2.5);
    const swing = rand(25, 85) * pick([-1, 1]);
    const steps = 28;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const s = Math.sin(t * Math.PI * 2 * waves);
      const x = x0 + (x1 - x0) * t + nx * s * swing;
      const y = y0 + (y1 - y0) * t + ny * s * swing;
      return { transform: `translate(${x}px,${y}px) rotate(${s * 22}deg) scale(${1 + s * 0.12})` };
    });
    move(el, frames, { duration: (length / rand(75, 150)) * 1000, easing: 'linear' }).then(() =>
      el.remove(),
    );
  }

  // ---------- balloons ----------
  const SKINS = ['#e4617c', '#f6b3b3', '#fbe3c9', '#5f93a8', '#b9b3dd', '#e8a56f'];
  const ROUND = 'M50 4C78 4 94 26 94 51 94 78 70 104 50 108 30 104 6 78 6 51 6 26 22 4 50 4z';
  const HEART =
    'M50 108C20 84 4 62 4 38 4 18 17 6 31 6c9 0 16 5 19 13C53 11 60 6 69 6c14 0 27 12 27 32 0 24-16 46-46 70z';

  function flyBalloon() {
    const width = Math.max(58, Math.min(innerWidth, innerHeight) * 0.13) * rand(0.8, 1.25);
    const el = document.createElement('div');
    el.className = 'balloon';
    el.style.width = `${width}px`;
    el.innerHTML = `<div class="sway" style="animation-delay:-${rand(0, 3)}s"><svg viewBox="0 0 100 200">
      <g fill="none" stroke="#4a3444" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M50 114c-14 24 14 36 0 58-5 9-3 16 2 24" stroke-width="3"/>
        <path d="M50 105l-8 13h16z" fill="#4a3444"/>
        <path class="skin" d="${pick([ROUND, HEART])}" fill="${pick(SKINS)}"/>
        <path d="M23 44c1-11 6-17 13-20" stroke="#fff" stroke-width="7"/>
      </g></svg></div>`;
    air.append(el);
    const x = rand(-width * 0.2, innerWidth - width * 0.8);
    const drift = rand(-70, 70);
    const height = width * 2;
    let popped = false;
    if (calm) {
      el.style.transform = `translate(${x}px,${rand(0, innerHeight - height)}px)`;
      el.animate({ opacity: [0, 1, 1, 0] }, { duration: 7000 }).finished.then(() => el.remove());
    } else {
      move(
        el,
        [
          { transform: `translate(${x}px,${innerHeight + 20}px)` },
          { transform: `translate(${x + drift}px,${-height - 20}px)` },
        ],
        { duration: rand(9000, 15000), easing: 'linear' },
      ).then(() => popped || el.remove());
    }
    const skin = el.querySelector('.skin');
    skin.addEventListener('pointerdown', (event) => {
      if (popped) return;
      popped = true;
      // it may be floating in front of the button she was aiming for
      if (document.elementsFromPoint(event.clientX, event.clientY).includes(next)) forward();
      burst(...centre(skin), 9, width * 1.5);
      move(
        el.firstElementChild,
        [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.35)', opacity: 0 },
        ],
        { duration: 140 },
      ).then(() => el.remove());
    });
  }

  // ---------- pictures fading in and out ----------
  const onScreen = [];
  let bag = [];

  function nextPicture() {
    for (let round = 0; round < 2; round++) {
      const i = bag.findIndex((p) => !onScreen.some((o) => o.drawing === p.drawing));
      if (i >= 0) return bag.splice(i, 1)[0];
      // bag empty (or only variants of what is visible): shuffle all of them in again
      bag = PICTURES.map((p) => [Math.random(), p])
        .sort((a, b) => a[0] - b[0])
        .map(([, p]) => p);
    }
  }

  const overlap = (a, b) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

  /** A random spot that covers as little as possible of the wish and the other pictures. */
  function freeSpot(w, h) {
    // from its layout size, because the wish may still be growing
    const text = {
      x: (innerWidth - wish.offsetWidth) / 2 - 6,
      y: innerHeight * 0.48 - wish.offsetHeight / 2 - 6,
      w: wish.offsetWidth + 12,
      h: wish.offsetHeight + 12,
    };
    let best;
    for (let i = 0; i < 90; i++) {
      const spot = { x: rand(10, innerWidth - w - 10), y: rand(10, innerHeight - h - 84), w, h };
      const cost = overlap(spot, text) * 4 + onScreen.reduce((sum, o) => sum + overlap(spot, o), 0);
      if (!best || cost < best.cost) best = { ...spot, cost };
      if (!cost) break;
    }
    return best;
  }

  async function showPicture() {
    const picture = nextPicture();
    if (!picture) return;
    const longest = Math.min(380, Math.sqrt(innerWidth * innerHeight) * rand(0.29, 0.35));
    const scale = Math.min(
      longest / Math.max(picture.w, picture.h),
      (innerHeight - 110) / picture.h,
    );
    let spot;
    // where it is tight, a slightly smaller picture still finds a place of its own
    for (const size of [1, 0.88, 0.76]) {
      spot = freeSpot(picture.w * scale * size, picture.h * scale * size);
      if (!spot.cost) break;
    }
    const place = { ...spot, drawing: picture.drawing };
    onScreen.push(place);

    const el = document.createElement('div');
    el.className = `pic${picture.cut ? '' : ' card'}`;
    el.style.width = `${spot.w}px`;
    el.style.height = `${spot.h}px`;
    const inner = document.createElement('div');
    inner.className = 'sway';
    inner.style.animationDelay = `-${rand(0, 3)}s`;
    const img = new Image();
    img.alt = '';
    img.draggable = false;
    img.src = picture.src;
    inner.append(img);
    el.append(inner);
    pictures.append(el);
    await img.decode().catch(() => {});
    if (!img.naturalWidth) {
      el.remove();
      onScreen.splice(onScreen.indexOf(place), 1);
      return;
    }

    el.addEventListener('pointerdown', (event) => {
      burst(event.clientX, event.clientY, 7, 90);
      img.animate(
        {
          transform: [
            'none',
            'scale(1.12,.88)',
            'translateY(-26px) scale(.95,1.06)',
            'scale(1.05,.95)',
            'none',
          ],
        },
        { duration: calm ? 1 : 620, easing: 'ease-out' },
      );
    });

    const at = `translate(${spot.x}px,${spot.y}px)`;
    const tilt = calm ? 0 : rand(-9, 9);
    const small = calm ? 1 : 0.72;
    await el.animate(
      [
        { opacity: 0, transform: `${at} rotate(${tilt * 2.5}deg) scale(${small})` },
        { opacity: 1, transform: `${at} rotate(${tilt}deg) scale(1)` },
      ],
      { duration: 1100, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'both' },
    ).finished;
    await wait(rand(4200, 7000));
    await el.animate(
      [
        { opacity: 1, transform: `${at} rotate(${tilt}deg) scale(1)` },
        { opacity: 0, transform: `${at} rotate(${-tilt}deg) scale(${calm ? 1 : 0.86})` },
      ],
      { duration: 1200, easing: 'ease-in', fill: 'both' },
    ).finished;
    el.remove();
    onScreen.splice(onScreen.indexOf(place), 1);
  }

  // ---------- running the finale ----------
  /** Calls `spawn` again and again with a random pause; rests while the tab is in the background. */
  async function keep(spawn, least, most) {
    for (;;) {
      if (!document.hidden) spawn();
      await wait(rand(least, most));
    }
  }
  let flying = false;
  function startFlying() {
    if (flying) return;
    flying = true;
    keep(flyHeart, 260, 720);
    keep(flyBalloon, 1100, 2400);
  }
  let partying = false;
  function startParty() {
    if (partying) return;
    partying = true;
    const most = () => (innerWidth * innerHeight < 500000 ? 4 : 5);
    keep(
      () => {
        if (onScreen.length < most()) showPicture();
      },
      650,
      1300,
    );
  }

  // ---------- the letter ----------
  /** Wraps every word, so the words can pop up one after the other. */
  function wrapWords(say) {
    for (const node of [...say.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) {
        node.classList.add('w');
        continue;
      }
      const parts = node.textContent
        .split(/(\s+)/)
        .filter(Boolean)
        .map((part) => {
          if (/^\s+$/.test(part)) return ' ';
          const word = document.createElement('span');
          word.className = 'w';
          word.textContent = part;
          return word;
        });
      node.replaceWith(...parts);
    }
  }

  // Words that act out what they say, once they have popped up.
  const ACTS = {
    shaky: (el, delay) =>
      move(
        el,
        {
          transform: [
            'none',
            ...Array.from(
              { length: 12 },
              (_, i) => `translateX(${i % 2 ? 3 : -3}px) rotate(${i % 2 ? 8 : -8}deg)`,
            ),
            'none',
          ],
        },
        { duration: 1200, delay, easing: 'linear' },
      ),
    strong: (el, delay) =>
      move(
        el,
        {
          transform: [
            'none',
            'scale(.9)',
            'scale(1.5) rotate(-4deg)',
            'scale(1.5) rotate(4deg)',
            'none',
          ],
        },
        { duration: 1000, delay },
      ),
    fell: (el, delay) => {
      el.style.transformOrigin = '0 60%';
      return move(
        el,
        [
          { transform: 'none', easing: 'cubic-bezier(.6,0,.9,.4)' },
          { transform: 'rotate(62deg) translateY(4px)', offset: 0.22 },
          { transform: 'rotate(50deg)', offset: 0.3 },
          { transform: 'rotate(60deg)', offset: 0.38 },
          { transform: 'rotate(60deg)', offset: 0.68, easing: SPRING },
          { transform: 'none' },
        ],
        { duration: 2100, delay },
      );
    },
    love: (el, delay) =>
      move(
        el,
        {
          transform: ['none', 'scale(1.4)', 'scale(1)', 'scale(1.3)', 'none'],
        },
        { duration: 900, delay, iterations: 2 },
      ),
    jam: (el, delay) =>
      move(
        el,
        {
          transform: [
            'none',
            'scale(1.25,.7)',
            'translateY(-16px) scale(.9,1.2)',
            'scale(1.25,.75)',
            'translateY(-8px) scale(.95,1.1)',
            'scale(1.1,.9)',
            'none',
          ],
        },
        { duration: 1100, delay },
      ),
  };

  function say(index) {
    const el = says[index];
    const words = [...el.querySelectorAll('.w')];
    const gap = Math.min(85, 700 / words.length);
    el.classList.add('on');
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    words.forEach((word, i) => {
      const delay = i * gap;
      const act = word.dataset.fx;
      if (calm) {
        word.animate({ opacity: [0, 1] }, { duration: 700, fill: 'both' });
      } else if (el.classList.contains('still')) {
        // "never changed": the one sentence that stays exactly where it is
        move(word, { opacity: [0, 1] }, { duration: 900, delay: 0 });
      } else if (act === 'up') {
        // comes in lying on its side and gets back up
        word.style.transformOrigin = '0 100%';
        move(
          word,
          [
            { opacity: 0, transform: 'rotate(75deg) translateY(6px)' },
            { opacity: 1, transform: 'rotate(75deg) translateY(6px)', offset: 0.3 },
            { opacity: 1, transform: 'rotate(66deg)', offset: 0.5, easing: SPRING },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 1500, delay },
        );
      } else {
        move(
          word,
          [
            { opacity: 0, transform: `translateY(18px) rotate(${rand(-14, 14)}deg) scale(.5)` },
            { opacity: 1, offset: 0.5 },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 620, delay, easing: SPRING },
        );
        ACTS[act]?.(word, delay + 650);
      }
    });
    const last = words.at(-1).getBoundingClientRect();
    const inside = paper.getBoundingClientRect();
    if (last.bottom < inside.bottom) {
      setTimeout(
        () => burst(last.right + 4, last.top + last.height / 2, 3, 34),
        words.length * gap + 200,
      );
    }
  }

  // The two of us start at the two ends of the paper and hop closer with every line,
  // until they snuggle up in the middle.
  function perch(hop) {
    const width = $('.perch').clientWidth;
    const way = Math.max(0, shown - 1) / (says.length - 1);
    const hug = 6; // overlap in px
    [
      [me, (width / 2 - me.offsetWidth + hug) * way, 1],
      [her, width - her.offsetWidth - (width / 2 - her.offsetWidth + hug) * way, -1],
    ].forEach(([el, x, side]) => {
      const from = Number(el.dataset.x ?? x);
      el.dataset.x = x;
      const to = `translate(${x}px,0)`;
      if (hop && !calm) {
        move(
          el,
          [
            { transform: `translate(${from}px,0) scale(1.12,.84)` },
            {
              transform: `translate(${(from + x) / 2}px,-24px) rotate(${side * 9}deg) scale(.94,1.08)`,
              offset: 0.45,
            },
            { transform: `${to} scale(1.1,.88)`, offset: 0.8 },
            { transform: to },
          ],
          { duration: 480, delay: side > 0 ? 0 : 90 },
        );
      } else {
        // only the hops; the CSS animation that lets them breathe goes on
        for (const a of el.getAnimations()) if (!(a instanceof CSSAnimation)) a.cancel();
        el.style.transform = to;
      }
    });
  }
  addEventListener('resize', () => letter.hidden || perch(false));

  function together() {
    move(
      $('.spark'),
      [
        { opacity: 0, transform: 'translateY(16px) scale(.2)' },
        { opacity: 1, transform: 'scale(1.5)', offset: 0.6 },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 700, delay: 450, easing: SPRING },
    );
    setTimeout(() => burst(...centre($('.spark')), 12, 110), calm ? 0 : 800);
  }

  function forward() {
    if (busy) return;
    if (shown === says.length) return tuckAway();
    say(shown++);
    perch(true);
    if (shown === says.length) {
      together();
      // hearts and balloons join in as soon as the last line is there
      setTimeout(() => {
        // unless she has already gone on
        if (!busy && !letter.hidden) air.classList.add('front');
        startFlying();
      }, 900);
    }
  }

  /** Lets the paper grow out of (or shrink into) another element. */
  function morph(other, back) {
    const a = other.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    const small =
      `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) ` +
      `scale(${a.width / b.width},${a.height / b.height})`;
    const frames = [{ transform: small }, { transform: 'none' }];
    return move(stage, back ? frames.reverse() : frames, {
      duration: back ? 520 : 850,
      easing: back ? 'cubic-bezier(.5,0,.8,.4)' : 'cubic-bezier(.3,1.35,.5,1)',
    });
  }

  async function openEnvelope() {
    if (envelope.classList.contains('locked')) return password.focus();
    if (busy) return;
    busy = true;
    preload();
    const flap = $('.flap');
    const seal = $('.seal');
    const sheet = $('.sheet');
    const bob = $('.bob');
    // take over from wherever the idle animations are right now
    const peeks = [$('.peek.left'), $('.peek.right')];
    const [bobNow, ...peeksNow] = [bob, ...peeks].map((el) => getComputedStyle(el).transform);
    envelope.classList.add('opening');
    peeks.forEach((el, i) =>
      move(el, { transform: [peeksNow[i], 'none'] }, { duration: 320, easing: SPRING }),
    );

    // a giggle, then the seal jumps off
    await move(
      bob,
      {
        transform: [
          bobNow,
          'rotate(-5deg)',
          'rotate(5deg)',
          'rotate(-4deg)',
          'rotate(4deg)',
          'rotate(0)',
        ],
      },
      { duration: 460 },
    );
    burst(...centre(seal), 14, 150);
    move(
      seal,
      [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'translateY(-60%) scale(1.5) rotate(12deg)', opacity: 1, offset: 0.5 },
        { transform: 'translateY(-150%) scale(.4) rotate(40deg)', opacity: 0 },
      ],
      { duration: 560 },
    );
    await wait(calm ? 0 : 260);

    // flap up: half way round it passes behind the sheet
    const turned = (deg) => ({ transform: `perspective(900px) rotateX(${deg}deg)` });
    await move(flap, [turned(0), turned(90)], { duration: 240, easing: 'ease-in' });
    flap.classList.add('behind');
    await move(flap, [turned(90), turned(180)], { duration: 380, easing: SPRING });

    peeks.forEach((el, i) =>
      move(
        el,
        { transform: ['none', 'translateY(110%)'] },
        { duration: 400, delay: 200 + i * 100 },
      ),
    );
    await move(
      sheet,
      { transform: ['none', 'translateY(-62%)'] },
      {
        duration: 700,
        easing: 'cubic-bezier(.4,1.3,.5,1)',
      },
    );

    // the sheet becomes the letter while the envelope drops out of view
    letter.hidden = false;
    next.style.visibility = 'hidden';
    me.style.visibility = her.style.visibility = 'hidden';
    perch(false);
    const grown = morph(sheet);
    sheet.style.visibility = 'hidden';
    move(
      bob,
      { transform: ['none', 'translateY(130vh) rotate(-14deg)'] },
      { duration: 800, easing: 'cubic-bezier(.6,-.2,.9,.5)' },
    );
    await grown;
    envelope.hidden = true;

    for (const buddy of [me, her]) {
      buddy.style.visibility = '';
      const x = `translate(${buddy.dataset.x}px,0)`;
      move(buddy, [{ transform: `${x} scale(1,0)` }, { transform: `${x} scale(1)` }], {
        duration: 420,
        easing: SPRING,
      });
    }
    await wait(calm ? 0 : 350);
    busy = false;
    forward();
    await wait(calm ? 0 : 500);
    next.style.visibility = '';
    move(next, [{ scale: 0 }, { scale: 1 }], { duration: 420, easing: SPRING });
    focusOn(next);
  }

  /** The letter folds up into the little envelope at the bottom and the pictures take over. */
  async function tuckAway() {
    busy = true;
    again.hidden = false;
    again.style.visibility = 'hidden';
    await morph(again, true);
    letter.hidden = true;
    again.style.visibility = '';
    move(again, [{ scale: 0.6 }, { scale: 1 }], { duration: 420, easing: SPRING });
    burst(...centre(again), 8, 80);
    air.classList.remove('front');
    if (wish.hidden) {
      wish.hidden = false;
      move(
        wish,
        [
          { opacity: 0, scale: 0.4 },
          { opacity: 1, scale: 1 },
        ],
        { duration: 900, easing: SPRING },
      );
    }
    startFlying();
    startParty();
    focusOn(again);
    busy = false;
  }

  async function readAgain() {
    if (busy) return;
    busy = true;
    letter.hidden = false;
    paper.scrollTop = 0;
    perch(false);
    const grown = morph(again);
    again.hidden = true;
    await grown;
    focusOn(next);
    busy = false;
  }

  // ---------- the lock ----------
  // letter.bin is written by tools/lock-letter.mjs, which describes the format.
  const normalise = (text) => text.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();

  let download;
  /** Fetches the locked letter once; after a failure the next call tries again. */
  function lockedLetter() {
    download ??= fetch('letter.bin')
      .then((response) => {
        if (!response.ok) throw new Error(`letter.bin: ${response.status}`);
        return response.arrayBuffer();
      })
      .catch((error) => {
        download = undefined;
        throw error;
      });
    return download;
  }

  /** Resolves to the content, or to undefined if the password is wrong. */
  async function decrypt(bin, word) {
    const secret = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(normalise(word)),
      'PBKDF2',
      false,
      ['deriveKey'],
    );
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        salt: bin.slice(4, 20),
        iterations: new DataView(bin).getUint32(0),
      },
      secret,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );
    return crypto.subtle
      .decrypt({ name: 'AES-GCM', iv: bin.slice(20, 32) }, key, bin.slice(32))
      .catch(() => undefined);
  }

  /** Puts the decrypted text and pictures into the page. */
  async function fill(content) {
    const start = 4 + new DataView(content).getUint32(0);
    const {
      wish: title,
      text,
      drawings,
      sizes,
    } = JSON.parse(new TextDecoder().decode(content.slice(4, start)));
    let at = start;
    const [mine, hers, ...rest] = sizes.map((size) => {
      const file = new Blob([content.slice(at, at + size)], { type: 'image/webp' });
      at += size;
      return URL.createObjectURL(file);
    });
    PICTURES = drawings.map(([w, h, cut, drawing], i) => ({ src: rest[i], w, h, cut, drawing }));
    wish.innerHTML = title;
    paper.innerHTML = text;
    says = [...paper.querySelectorAll('.say')];
    says.forEach(wrapWords);
    const portraits = [...document.querySelectorAll('[data-who]')];
    for (const img of portraits) {
      img.src = img.dataset.who === 'me' ? mine : hers;
      img.hidden = false;
    }
    await Promise.all(portraits.map((img) => img.decode().catch(() => {})));
  }

  async function unlock(event) {
    event.preventDefault();
    if (busy) return;
    busy = true;
    hint.textContent = 'Hmm, let me see…';
    try {
      const content = await decrypt(await lockedLetter(), password.value);
      if (content) {
        await fill(content);
        envelope.classList.remove('locked');
        envelope.setAttribute('aria-label', 'A letter for muru. Open it.');
        hint.textContent = '';
        password.value = '';
        password.blur(); // puts the keyboard of a phone away
        burst(...centre($('.seal')), 14, 150);
        // a ring around the envelope only helps where there is a real keyboard
        if (matchMedia('(hover: hover)').matches) focusOn(envelope);
        await move(gate, { opacity: [1, 0], scale: [1, 0.8] }, { duration: 260 });
        gate.hidden = true;
      } else {
        hint.textContent = 'Nope, that’s not it. Try again!';
        password.select();
        move(
          envelope,
          { translate: ['0', '-14px', '14px', '-10px', '10px', '0'] },
          { duration: 460, easing: 'ease-in-out' },
        );
      }
    } catch {
      hint.textContent = 'The letter didn’t arrive. Check your internet and try again.';
    }
    busy = false;
  }

  gate.addEventListener('submit', unlock);
  lockedLetter().catch(() => {});
  document.fonts.load('500 1em Mali').catch(() => {}); // the letter's font, before it is needed

  envelope.addEventListener('click', openEnvelope);
  next.addEventListener('click', forward);
  again.addEventListener('click', readAgain);
}
