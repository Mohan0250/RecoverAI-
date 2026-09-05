import gsap from 'gsap';

export const runEntranceAnimation = () => {
  const tl = gsap.timeline();

  // Reset opacity if rerunning
  gsap.set('.sidebar, .page-header, .financial-summary, .pipeline-node-container, .panel', { opacity: 0 });

  tl.fromTo('.sidebar', 
    { x: -50, opacity: 0 }, 
    { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
  )
  .fromTo('.page-header', 
    { y: -20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, 
    '-=0.2'
  )
  .fromTo('.financial-summary', 
    { y: 20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, 
    '-=0.1'
  )
  .fromTo('.pipeline-node-container, .decision-branch-container', 
    { x: 20, opacity: 0 }, 
    { x: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' },
    '-=0.1'
  )
  .fromTo('.panel',
    { y: 20, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.3, stagger: 0.1, ease: 'power2.out' },
    '-=0.2'
  );

  return tl;
};
