import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useRideStore } from '../../store/rideStore';

interface KineticTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}

export function KineticText({
  text,
  className = 'narrative-headline',
  as: Tag = 'h2',
}: KineticTextProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useRideStore((s) => s.reducedMotion);

  const words = text.split(' ');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const targets = el.querySelectorAll('.kinetic-word');
    gsap.killTweensOf(targets);

    if (reducedMotion) {
      gsap.set(targets, { opacity: 1, y: 0, rotate: 0 });
      return;
    }

    gsap.fromTo(
      targets,
      { opacity: 0, y: 18, rotate: -1.5 },
      {
        opacity: 1,
        y: 0,
        rotate: 0,
        duration: 0.45,
        stagger: 0.055,
        ease: 'back.out(1.5)',
      }
    );
  }, [text, reducedMotion]);

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="kinetic-word" aria-hidden="true">
          {word}
        </span>
      ))}
    </Tag>
  );
}
