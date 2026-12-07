// SCHOLY motion: explosive splash, hero entrance and scroll reveals.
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

    // 1. The arch slams in, overshoots, and settles
    splashTl.fromTo(mark,
      { opacity: 0, scale: 0.2, rotation: -12 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.2)' }
    );

    // 2. Shockwave ring bursts out from the mark, with a coral flash behind it
    splashTl.fromTo(burst,
      { opacity: 0.9, scale: 0.3 },
      { opacity: 0, scale: 6, duration: 0.6, ease: 'power3.out' },
      '<'
    );

    // 3. The name shoots out beside the arch
    splashTl.fromTo(word,
      { opacity: 0, x: -60, scale: 0.6 },
      { opacity: 1, x: 0, scale: 1, duration: 0.4, ease: 'expo.out' },
      '-=0.35'
    );

    // 4. Short hold
    splashTl.to({}, { duration: 0.3 });

    // 5. Snap away: everything lifts and the background clears
    splashTl.to([mark, word], {
      opacity: 0,
      y: -18,
      duration: 0.35,
      ease: 'power3.in',
      stagger: 0.04
    });
    splashTl.to(splash, {
      opacity: 0,
      scale: 1.05,
      duration: 0.4,
      ease: 'power2.in'
    }, '-=0.2');

    // Home starts while the splash is finishing
    heroStart = splashTl.duration() - 0.35;
  }

  // Hero: the content snaps into place
  var intro = gsap.timeline({ delay: heroStart, defaults: { ease: 'power4.out' } });

  intro
    .from('.eyebrow', { opacity: 0, y: 18, duration: 0.45 })
    .from('.hero h1', { opacity: 0, y: 36, scale: 0.92, duration: 0.6 }, '-=0.3')
    .from('.hero > p:not(.eyebrow)', { opacity: 0, y: 20, duration: 0.45 }, '-=0.4')
    .from('.hero-btn', { opacity: 0, y: 18, scale: 0.9, duration: 0.45, ease: 'back.out(2)' }, '-=0.35')
    .from('.bottom-nav a', { opacity: 0, y: 24, duration: 0.4, stagger: 0.05 }, '-=0.4');

  // Scroll reveals need ScrollTrigger
  if (!window.ScrollTrigger) return;

  gsap.from('.quick-access h2', {
    opacity: 0,
    y: 30,
    duration: 0.5,
    ease: 'power4.out',
    scrollTrigger: { trigger: '.quick-access', start: 'top 92%', once: true }
  });

  gsap.from('.quick-card', {
    opacity: 0,
    y: 40,
    scale: 0.94,
    duration: 0.5,
    ease: 'power4.out',
    stagger: 0.08,
    scrollTrigger: { trigger: '.quick-grid', start: 'top 95%', once: true }
  });

  gsap.utils.toArray('.placeholder').forEach(function (section) {
    gsap.from(section, {
      opacity: 0,
      y: 40,
      duration: 0.6,
      ease: 'power4.out',
      scrollTrigger: { trigger: section, start: 'top 92%', once: true }
    });
  });
})();
