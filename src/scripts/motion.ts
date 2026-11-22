export async function startMotion() {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const { gsap } = await import('gsap');
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  const { CustomEase } = await import('gsap/CustomEase');
  gsap.registerPlugin(ScrollTrigger, CustomEase);

  CustomEase.create('weightless', 'M0,0 C0.22,1,0.36,1,1,1');

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, index) => {
    gsap.from(el, {
      y: 22,
      autoAlpha: 0,
      duration: 0.85,
      ease: 'weightless',
      delay: (index % 4) * 0.06,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  const photo = document.querySelector<HTMLElement>('.hero-media img');
  if (photo) {
    gsap.to(photo, {
      yPercent: 7,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 },
    });
  }
}
