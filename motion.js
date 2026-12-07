// SCHOLY motion: hero entrance and scroll reveals.
// Skipped completely when the visitor has asked for reduced motion.
(function () {
  if (!window.gsap) return;
  if (window.SCHOLY_REDUCE_MOTION) return;

  // Hero: the eyebrow, heading, tagline and button arrive one after another
  var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

  intro
    .from('.eyebrow', { opacity: 0, y: 12, duration: 0.6 })
    .from('.hero h1', { opacity: 0, y: 24, duration: 0.9 }, '-=0.35')
    .from('.hero > p:not(.eyebrow)', { opacity: 0, y: 16, duration: 0.7 }, '-=0.5')
    .from('.hero-btn', { opacity: 0, y: 12, duration: 0.6 }, '-=0.4')
    .from('.bottom-nav', { opacity: 0, y: 20, duration: 0.6 }, '-=0.6');

  // Scroll reveals need ScrollTrigger, so skip them if it didn't load
  if (!window.ScrollTrigger) return;

  // Quick access: the heading, then the cards one after another
  gsap.from('.quick-access h2', {
    opacity: 0,
    y: 20,
    duration: 0.7,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.quick-access', start: 'top 85%', once: true }
  });

  gsap.from('.quick-card', {
    opacity: 0,
    y: 24,
    duration: 0.7,
    ease: 'power2.out',
    stagger: 0.1,
    scrollTrigger: { trigger: '.quick-grid', start: 'top 88%', once: true }
  });

  // Placeholder sections fade up as they come into view
  gsap.utils.toArray('.placeholder').forEach(function (section) {
    gsap.from(section, {
      opacity: 0,
      y: 28,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: section, start: 'top 88%', once: true }
    });
  });
})();
