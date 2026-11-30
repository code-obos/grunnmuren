import { cx } from 'cva';
import {
  type CSSProperties,
  type ElementType,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls back once, the first time the element scrolls into view */
const observeOnce = (element: Element, onEnter: () => void) => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        onEnter();
        observer.disconnect();
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );
  observer.observe(element);
  return () => observer.disconnect();
};

/** True once the element has scrolled into view, or right away with `immediate` */
const useInView = (ref: RefObject<Element | null>, immediate = false) => {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    if (immediate || prefersReducedMotion()) {
      // Two frames, so the hidden state is painted before the transition starts
      const frame = requestAnimationFrame(() => requestAnimationFrame(() => setInView(true)));
      return () => cancelAnimationFrame(frame);
    }
    return observeOnce(element, () => setInView(true));
  }, [ref, immediate]);
  return inView;
};

/**
 * Turns on the motion for everything inside the root: `[data-rv]` gets `in` when it scrolls into
 * view, `[data-speed]` moves with the scroll, and `.progress` fills up as you scroll down.
 * Nothing happens with reduced motion, and the page shows as it is.
 */
export const useMotion = (rootRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) {
      return;
    }
    root.classList.add('motion');

    // These elements are React's, but the page never renders again, so the class stays
    const cleanups = [...root.querySelectorAll('[data-rv]')].map((element) =>
      observeOnce(element, () => element.classList.add('in')),
    );

    const parallax = [...root.querySelectorAll<HTMLElement>('[data-speed]')];
    const progress = root.querySelector<HTMLElement>('.progress > i');
    const hero = root.querySelector<HTMLElement>('.hero-wrap');
    let frame = 0;

    const tick = () => {
      frame = 0;
      const viewport = window.innerHeight;
      for (const element of parallax) {
        const box = (element.parentElement ?? element).getBoundingClientRect();
        const offset = (box.top + box.height / 2 - viewport / 2) / viewport;
        element.style.transform = `translate3d(0, ${(-offset * Number(element.dataset.speed) * 100).toFixed(1)}px, 0)`;
      }
      const max = document.documentElement.scrollHeight - viewport;
      if (progress) {
        progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      }
      if (hero) {
        const y = Math.min(window.scrollY, viewport);
        hero.style.setProperty('--hs', (1 + (y / viewport) * 0.08).toFixed(4));
        hero.style.setProperty('--hy', `${(y * 0.25).toFixed(1)}px`);
      }
    };
    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    tick();

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.classList.remove('motion');
    };
  }, [rootRef]);
};

type RevealLinesProps = {
  children: string;
  as?: ElementType;
  className?: string;
  /** Wait before the first line, like `300ms` */
  delay?: string;
  /** Reveal right away instead of when it scrolls into view, for the hero */
  immediate?: boolean;
  id?: string;
};

/**
 * Text that slides up line by line from under a mask. The lines are measured in the browser,
 * so they break where the text actually breaks, and are measured again when the width changes.
 */
export const RevealLines = ({
  children,
  as: Component = 'span',
  className,
  delay,
  immediate,
  id,
}: RevealLinesProps) => {
  const ref = useRef<HTMLElement>(null);
  const [lines, setLines] = useState<Array<string>>();
  const inView = useInView(ref, immediate);
  const words = children.split(/\s+/).filter(Boolean);

  // Renders the words once, reads where each one lands, and groups them into lines
  useLayoutEffect(() => {
    const element = ref.current;
    if (lines || !element) {
      return;
    }
    const grouped: Array<Array<string>> = [];
    let top: number | undefined;
    for (const word of element.querySelectorAll<HTMLElement>('[data-word]')) {
      if (top === undefined || Math.abs(word.offsetTop - top) > 2) {
        grouped.push([]);
        top = word.offsetTop;
      }
      grouped.at(-1)?.push(word.textContent ?? '');
    }
    setLines(grouped.map((line) => line.join(' ')));
  }, [lines]);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth !== width) {
        width = element.clientWidth;
        setLines(undefined);
      }
    });
    observer.observe(element);
    // The font changes where the lines break
    void document.fonts?.ready.then(() => setLines(undefined));
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      ref={ref}
      id={id}
      className={cx('block', className, inView && 'in')}
      style={delay ? ({ '--d': delay } as CSSProperties) : undefined}
    >
      <span className="sr-only">{children}</span>
      {lines ? (
        lines.map((line, index) => (
          <span key={index} className="reveal-line" aria-hidden="true">
            <span className="reveal-inner" style={{ '--i': index } as CSSProperties}>
              {line}
            </span>
          </span>
        ))
      ) : (
        <span aria-hidden="true">
          {words.map((word, index) => (
            <span key={index} data-word>
              {word}{' '}
            </span>
          ))}
        </span>
      )}
    </Component>
  );
};

type CountUpProps = { to: number; prefix?: string; suffix?: string };

const format = new Intl.NumberFormat('nb-NO');

/** Counts up to the number when it scrolls into view. Screen readers get the number straight away */
export const CountUp = ({ to, prefix = '', suffix = '' }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!inView || prefersReducedMotion()) {
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, (now - start) / 1100);
      setValue(Math.round(to * (1 - (1 - progress) ** 4)));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [inView, to]);

  const text = (number: number) => `${prefix}${format.format(number)}${suffix}`;

  return (
    <span ref={ref}>
      <span className="sr-only">{text(to)}</span>
      <span aria-hidden="true">{text(value)}</span>
    </span>
  );
};
