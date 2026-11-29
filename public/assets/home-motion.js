/* Homepage motion system: animation grammar informed by the supplied
 * Faisalitebtools (glows/reveal/marquee) and DigitaVision (staggered rows/wipes)
 * captures. Original implementation, no copied competitor scripts.
 * Native Web Animations + IntersectionObserver; no external dependencies. */
(() => {
  'use strict';
  const root = document.querySelector('#home-hero.tc-hero');
  if (!root) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  const ease = 'cubic-bezier(.2,.8,.2,1)';
  const spring = 'cubic-bezier(.16,1,.3,1)';
  const canAnimate = typeof Element !== 'undefined' && !!Element.prototype.animate;
  const motion = (element, keyframes, options) => {
    if (!element || !canAnimate || reduced.matches) return;
    try { return element.animate(keyframes, { fill: 'both', easing: ease, ...options }); }
    catch (_) { return null; }
  };
  const enter = (el, delay, direction, amount) => {
    const d = direction === 'right' ? { x: 55, y: 10 } : direction === 'left' ? { x: -35, y: 5 } : { x: 0, y: amount || 45 };
    motion(el, [
      { opacity: 0, transform: 'translate3d(' + d.x + 'px,' + d.y + 'px,0) scale(.972)', filter: 'blur(6px)' },
      { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' }
    ], { duration: 790, delay, easing: spring });
  };
  // On first paint: rich headline wipe + editorial stagger + independent right workspace entrance.
  const hero = [
    ['.sgbt-hero-premium__intro', 30, 'up', 18],
    ['.hero__kicker', 80, 'up', 16],
    ['.hero__title', 155, 'up', 60],
    ['.hero__for', 360, 'up', 27],
    ['.hero__lead', 420, 'up', 29],
    ['.hero__cta', 510, 'up', 22],
    ['.hero-finder', 680, 'up', 24],
    ['.hero__trust', 750, 'up', 22],
    ['.sgbt-hero-premium__showcase', 300, 'right', 0]
  ];
  hero.forEach(([sel,delay,dir,offset]) => enter(root.querySelector(sel), delay,dir,offset));
  root.querySelectorAll('.sgbt-hero-premium__product').forEach((item,i) => enter(item,590 + i*100,'right',10));

  // On scroll: differentiated reveal choreography, not one generic fade for all elements.
  const groups = [
    ['.sgbt-why-new', '.sgbt-why-new__heading, .sgbt-why-new__card', 'up'],
    ['.sgbt-categories', '.sgbt-categories__heading, .sgbt-categories__card', 'up'],
    ['.sgbt-browse', '.sgbt-browse__heading, .sgbt-browse__card', 'up'],
    ['.sgbt-pricing', '.sgbt-pricing__heading, .sgbt-pricing__card', 'up'],
    ['.sgbt-hiw', '.sgbt-hiw__heading, .sgbt-hiw__step', 'up'],
    ['.sgbt-pricecmp', '.sgbt-pricecmp__heading, .sgbt-pricecmp__row', 'left'],
    ['.sgbt-picker', '.sgbt-picker__heading, .sgbt-picker__row', 'right'],
    ['.sgbt-savings', '.sgbt-savings__heading, .sgbt-savings__selector, .sgbt-savings__result', 'up'],
    ['.sgbt-trust', '.sgbt-trust__heading, .sgbt-trust__card', 'up'],
    ['.sgbt-editorial', '.sgbt-editorial__lead, .sgbt-editorial__panel, .sgbt-editorial__question', 'up'],
    ['.sgbt-final', '.sgbt-final__eyebrow, .sgbt-final h2, .sgbt-final__description, .sgbt-final__highlights, .sgbt-final__buttons, .sgbt-final__visual', 'up']
  ];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        io.unobserve(target);
        const list = target.__sgbtMotion;
        if (!list) return;
        list.forEach((el,i) => {
          if (el.closest('[hidden]')) return;
          const heading = /heading|__lead|__eyebrow|sgbt-final h2/.test(el.className || '') || el.tagName === 'H2';
          enter(el, Math.min(i, 7)*82 + (heading?0:55),target.__sgbtDirection,heading?27:43);
        });
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -40px 0px' });
    groups.forEach(([container,selector,direction]) => {
      const section = document.querySelector(container);
      if (!section) return;
      const elements = [...section.querySelectorAll(selector)].filter(el => !el.matches('[hidden]'));
      if (!elements.length) return;
      section.__sgbtMotion = elements.slice(0,40);
      section.__sgbtDirection = direction;
      io.observe(section);
    });
  }

  // Studio-grade interactive 3D spotlight on right-side workspace only.
  const stage = root.querySelector('.sgbt-hero-premium__showcase');
  const canTilt = window.matchMedia('(pointer:fine)').matches && window.innerWidth > 1050;
  if (stage && canTilt) {
    let raf = 0;
    stage.addEventListener('pointermove', e => {
      const box=stage.getBoundingClientRect();
      const x=(e.clientX-box.left)/box.width-.5;
      const y=(e.clientY-box.top)/box.height-.5;
      if(raf)cancelAnimationFrame(raf);
      raf=requestAnimationFrame(() => {
        stage.style.setProperty('--motion-x', (x*5).toFixed(2)+'deg');
        stage.style.setProperty('--motion-y', (-y*4).toFixed(2)+'deg');
        stage.style.setProperty('--motion-spot-x', ((x+.5)*100).toFixed(1)+'%');
        stage.style.setProperty('--motion-spot-y', ((y+.5)*100).toFixed(1)+'%');
      });
    }, {passive:true});
    stage.addEventListener('pointerleave', () => {
      if(raf)cancelAnimationFrame(raf);
      stage.style.setProperty('--motion-x','0deg');
      stage.style.setProperty('--motion-y','0deg');
      stage.style.setProperty('--motion-spot-x','50%');
      stage.style.setProperty('--motion-spot-y','50%');
    });
  }
})();
