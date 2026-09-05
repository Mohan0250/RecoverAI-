import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const AnimatedNumber: React.FC<{ value: number }> = ({ value }) => {
  const nodeRef = useRef<HTMLDivElement>(null);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value !== prevValue.current && nodeRef.current) {
      const obj = { val: prevValue.current };
      gsap.to(obj, {
        val: value,
        duration: 1,
        ease: 'power2.out',
        onUpdate: () => {
          if (nodeRef.current) {
            nodeRef.current.innerText = `₹${Math.floor(obj.val).toLocaleString()}`;
          }
        }
      });
      
      gsap.fromTo(nodeRef.current, 
        { color: 'var(--text)' }, 
        { color: 'var(--gold)', duration: 0.3, yoyo: true, repeat: 1 }
      );
      
      prevValue.current = value;
    }
  }, [value]);

  return <div ref={nodeRef}>₹{value.toLocaleString()}</div>;
};
