// SCHOLY motion: hero entrance and scroll reveals.
// Skipped completely when the visitor has asked for reduced motion.
(function () {
  if (!window.gsap) return;
  if (window.SCHOLY_REDUCE_MOTION) return;

  // Hero: plays once when the page opens
  var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

  intro
    .from('.eyebrow', { opacity: 0, y: 20, duration: 0.7 })
    .from('.hero h1', { opacity: 0, y: 40, scale: 0.94, duration: 1.1 }, '-=0.4')
    .from('.hero > p:not(.eyebrow)', { opacity: 0, y: 26, duration: 0.8 }, '-=0.7')
    .from('.hero-btn', { opacity: 0, y: 24, scale: 0.92, duration: 0.7, ease: 'back.out(1.6)' }, '-=0.5')
    .from('.bottom-nav a', { opacity: 0, y: 30, duration: 0.6, stagger: 0.08 }, '-=0.6');

  // Scroll reveals need ScrollTrigger, so skip them if it didn't load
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
