// SCHOLY motion: splash screen (about 8 seconds), hero entrance and scroll reveals.
(function () {
  if (!window.gsap) return;

  var splash = document.getElementById('splash');
  var seenBefore = false;
  try { seenBefore = sessionStorage.getItem('scholy-splash-seen') === '1'; } catch (e) {}

  // Reduced motion: no splash and no animation. The page shows straight away.
  if (window.SCHOLY_REDUCE_MOTION) {
    if (splash) splash.parentNode.removeChild(splash);
    return;
  }

  // The splash plays once per tab session. Later page loads skip it.
  if (splash && seenBefore) {
    splash.parentNode.removeChild(splash);
    splash = null;
  }

  var heroStart = 0;

  if (splash) {
    try { sessionStorage.setItem('scholy-splash-seen', '1'); } catch (e) {}

    var mark = splash.querySelector('.splash-mark');
    var word = splash.querySelector('.splash-word');
    var burst = splash.querySelector('.splash-burst');

    var splashTl = gsap.timeline({
      onComplete: function () {
        if (splash.parentNode) splash.parentNode.removeChild(splash);
      }
    });

    // 1. Pause on the empty cream screen (0 to 0.6 seconds)
    splashTl.to({}, { duration: 0.6 });

    // 2. The arch mark rises in and its rays settle (0.6 to 2.0 seconds)
    splashTl.fromTo(mark,
      { opacity: 0, scale: 0.3, rotation: -10 },
      { opacity: 1, scale: 1, rotation: 0, duration: 1.4, ease: 'back.out(1.6)' }
    );

    // 3. A shockwave ring spreads out from the mark (1.4 to 3.4 seconds)
    splashTl.fromTo(burst,
      { opacity: 0.8, scale: 0.4 },
      { opacity: 0, scale: 5, duration: 2.0, ease: 'power2.out' },
      '-=1.0'
    );

    // 4. The name is wiped on from left to right, like the sample (2.0 to 3.6 seconds)
    splashTl.fromTo(word,
      { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)', x: -12 },
      { clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 1.6, ease: 'power2.inOut' },
      '-=0.6'
    );

    // 5. Hold so the full logo can be seen (3.6 to 5.8 seconds)
    splashTl.to({}, { duration: 2.2 });

    // 6. The logo lifts and fades, arch first, then name (5.8 to 7.2 seconds)
    splashTl.to([mark, word], {
      opacity: 0,
      y: -16,
      duration: 1.0,
      ease: 'power2.in',
      stagger: 0.15
    });

    // 7. The cream background clears (7.2 to 8.0 seconds)
    splashTl.to(splash, {
      opacity: 0,
      duration: 0.8,
      ease: 'power2.inOut'
    }, '-=0.2');

    // Home starts while the splash is finishing
    heroStart = splashTl.duration() - 0.6;
  }

  // Hero: the content rises into place at a relaxed pace
  var intro = gsap.timeline({ delay: heroStart, defaults: { ease: 'power3.out' } });

  intro
    .from('.eyebrow', { opacity: 0, y: 20, duration: 0.8 })
    .from('.hero h1', { opacity: 0, y: 40, scale: 0.94, duration: 1.0 }, '-=0.5')
    .from('.hero > p:not(.eyebrow)', { opacity: 0, y: 24, duration: 0.8 }, '-=0.6')
    .from('.hero-btn', { opacity: 0, y: 22, scale: 0.92, duration: 0.8, ease: 'back.out(1.6)' }, '-=0.5')
    .from('.bottom-nav a', { opacity: 0, y: 26, duration: 0.7, stagger: 0.1 }, '-=0.5');

  // Scroll reveals need ScrollTrigger
  if (!window.ScrollTrigger) return;

  gsap.from('.quick-access h2', {
    opacity: 0,
    y: 36,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.quick-access', start: 'top 92%', once: true }
  });

  gsap.from('.quick-card', {
    opacity: 0,
    y: 50,
    scale: 0.94,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.15,
    scrollTrigger: { trigger: '.quick-grid', start: 'top 95%', once: true }
  });

  gsap.utils.toArray('.placeholder').forEach(function (section) {
    gsap.from(section, {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 92%', once: true }
    });
  });
})();
