// SCHOLY motion: splash screen, hero entrance and scroll reveals.
(function () {
  if (!window.gsap) return;

  var splash = document.getElementById('splash');
  var seenBefore = false;
  try { seenBefore = sessionStorage.getItem('scholy-splash-seen') === '1'; } catch (e) {}

  // Reduced motion: no splash, no animation, the page shows straight away
  if (window.SCHOLY_REDUCE_MOTION) {
    if (splash) splash.parentNode.removeChild(splash);
    return;
  }

  var SPLASH_LENGTH = 2.1;
  var heroDelay = 0;

  // The splash plays once per browser tab session. Later visits skip it.
  if (splash && seenBefore) {
    splash.parentNode.removeChild(splash);
    splash = null;
  }

  if (splash) {
    try { sessionStorage.setItem('scholy-splash-seen', '1'); } catch (e) {}
    heroDelay = SPLASH_LENGTH - 0.2;

    gsap.timeline()
      .from('.splash-logo', { opacity: 0, scale: 0.9, duration: 0.9, ease: 'power3.out' })
      .to('.splash', {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.inOut',
        delay: 0.6,
        onComplete: function () {
          splash.parentNode.removeChild(splash);
        }
      });
  }

  // Hero: starts after the splash has faded
  gsap.timeline({ delay: heroDelay, defaults: { ease: 'power3.out' } })
    .from('.eyebrow', { opacity: 0, y: 20, duration: 0.7 })
    .from('.hero h1', { opacity: 0, y: 40, scale: 0.94, duration: 1.1 }, '-=0.4')
    .from('.hero > p:not(.eyebrow)', { opacity: 0, y: 26, duration: 0.8 }, '-=0.7')
    .from('.hero-btn', { opacity: 0, y: 24, scale: 0.92, duration: 0.7, ease: 'back.out(1.6)' }, '-=0.5')
    .from('.bottom-nav a', { opacity: 0, y: 30, duration: 0.6, stagger: 0.08 }, '-=0.6');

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
