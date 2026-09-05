import gsap from 'gsap';

export const animateEventArrival = (elementId: string) => {
  gsap.fromTo(`#${elementId}`, 
    { opacity: 0, scale: 0.5, y: -20 },
    { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)' }
  );
};

export const animateNodeActivation = (nodeId: string, isActive: boolean, isBlocked: boolean = false) => {
  const el = document.getElementById(nodeId);
  if (!el) return;

  if (isActive) {
    gsap.to(el, {
      borderColor: isBlocked ? 'var(--color-at-risk)' : 'var(--color-recovered)',
      backgroundColor: 'var(--bg-surface-hover)',
      duration: 0.3,
      scale: 1.02
    });
  } else {
    gsap.to(el, {
      borderColor: 'var(--border-subtle)',
      backgroundColor: 'transparent',
      duration: 0.5,
      scale: 1
    });
  }
};

export const animateTokenMovement = (tokenId: string, targetY: number, onComplete?: () => void) => {
  gsap.to(`#${tokenId}`, {
    y: targetY,
    duration: 1.5,
    ease: 'power1.inOut',
    onComplete
  });
};
