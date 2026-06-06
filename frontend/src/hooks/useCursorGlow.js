import { useEffect, useRef } from 'react';

export function useCursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);
    glowRef.current = glow;

    const move = (e) => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    };

    window.addEventListener('mousemove', move);
    return () => {
      window.removeEventListener('mousemove', move);
      if (glow.parentNode) glow.parentNode.removeChild(glow);
    };
  }, []);

  return glowRef;
}
