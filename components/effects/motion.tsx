'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

/** How much the effects move: all of it, a calmer version, or nothing. */
export type MotionLevel = 'full' | 'subtle' | 'off';

/** An effect's own setting: a level, `false` for still, or `true` for the provider's. */
export type MotionSetting = MotionLevel | boolean;

const MotionContext = createContext<MotionLevel>('full');

export type MotionProviderProps = {
  /** Defaults to `full`. The visitor's reduced-motion setting still wins. */
  level?: MotionLevel;
  children: ReactNode;
};

/**
 * Sets the motion level for every effect inside it, for scripted effects
 * through context and for CSS-only ones through `data-motion`.
 */
export function MotionProvider({ level = 'full', children }: MotionProviderProps) {
  return (
    <MotionContext value={level}>
      <div data-slot="motion-provider" data-motion={level} className="contents">
        {children}
      </div>
    </MotionContext>
  );
}

/** True when the visitor's system asks for reduced motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** The level an effect runs at: its own setting over the provider's, and `off` under reduced motion. */
export function useMotionLevel(setting: MotionSetting = true): MotionLevel {
  const provided = useContext(MotionContext);
  const reduced = useReducedMotion();
  if (reduced || setting === false) return 'off';
  return setting === true ? provided : setting;
}

/** True once the element has scrolled into view, and from then on. */
export function useInView(ref: RefObject<Element | null>, margin = '0px 0px -10% 0px') {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin, seen]);
  return seen;
}

/** True on a device with a mouse or trackpad, where hover effects make sense. */
export function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    setFine(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false);
  }, []);
  return fine;
}
