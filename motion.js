// SCHOLY motion: splash screen (8 seconds, timed to match the reference sequence), hero entrance and scroll reveals.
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

    // Each step starts at an exact time (in seconds) on the 8-second timeline

    // 0.2 to 2.0: the arch grows in from small, like the rays growing in the sample
    splashTl.fromTo(mark,
      { opacity: 0, scale: 0.4 },
      { opacity: 1, scale: 1, duration: 1.8, ease: 'power3.out' },
      0.2
    );

    // 1.8 to 4.0: a shockwave ring spreads out from the arch
    splashTl.fromTo(burst,
      { opacity: 0.7, scale: 0.4 },
      { opacity: 0, scale: 5, duration: 2.2, ease: 'power2.out' },
      1.8
    );

    // 2.0 to 4.0: the name is wiped on from left to right
    splashTl.fromTo(word,
      { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.0, ease: 'power2.inOut' },
      2.0
    );

    // 4.0 to 7.0: the full logo holds on screen (nothing moves)

    // 7.0 to 7.7: the arch and name lift and fade, one after the other
    splashTl.to([mark, word], {
      opacity: 0,
      y: -14,
      duration: 0.7,
      ease: 'power2.in',
      stagger: 0.1
    }, 7.0);

    // 7.6 to 8.0: the cream background clears
    splashTl.to(splash, {
      opacity: 0,
      duration: 0.4,
      ease: 'power2.inOut'
    }, 7.6);

    // Home starts while the splash is finishing
    heroStart = 7.5;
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
