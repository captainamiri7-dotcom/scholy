// Gentle entrance for the heading, tagline and bottom bar
(function () {
  // If GSAP didn't load, or the visitor asked for less motion, show the page as it is
  if (!window.gsap) return;
  if (window.SCHOLY_REDUCE_MOTION) return;

  gsap.from(['h1', 'main p', '.bottom-nav'], {
    opacity: 0,
    y: 16,
    duration: 0.8,
    ease: 'power2.out',
    stagger: 0.12
  });
})();
