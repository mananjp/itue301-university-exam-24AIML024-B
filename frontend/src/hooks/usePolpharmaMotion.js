import { useEffect, useRef, useState } from 'react';

/**
 * Smooth Lenis-inspired wheel damping (lerp ~0.085) that preserves
 * native scrollbar dragging, nested scrollable regions, and reduced-motion preferences.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    // Only enhance pointer wheel scrolling on fine-pointer desktop devices
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return undefined;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = null;
    let active = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.45) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        active = false;
        rafId = null;
        return;
      }
      currentY += diff * 0.095;
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(step);
    };

    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      // Ignore inner scrollable selects/textareas/containers
      let el = e.target;
      while (el && el !== document.body) {
        const tag = el.tagName;
        if (tag === 'SELECT' || tag === 'TEXTAREA') return;
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        if (
          (overflowY === 'auto' || overflowY === 'scroll') &&
          el.scrollHeight > el.clientHeight
        ) {
          return;
        }
        el = el.parentElement;
      }

      e.preventDefault();
      if (!active) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      const delta =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;
      targetY = Math.min(maxScroll(), Math.max(0, targetY + delta * 1.05));
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(step);
      }
    };

    const onNativeScroll = () => {
      if (!active) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const cancelMomentum = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      active = false;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('hashchange', cancelMomentum);
    window.addEventListener('keydown', cancelMomentum);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('hashchange', cancelMomentum);
      window.removeEventListener('keydown', cancelMomentum);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}

/**
 * Tracks whether an element has entered the viewport so sections & cards
 * trigger Polpharma's osmo reveal and blur-to-sharp entrance smoothly.
 */
export function useInViewReveal(options = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: options.threshold ?? 0.12,
        rootMargin: options.rootMargin ?? '0px 0px -40px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [options.threshold, options.rootMargin]);

  return [ref, visible];
}

/**
 * Determines whether the fixed top NavBar sits over a light surface or dark hero.
 */
export function useNavTheme(isDarkHeroRoute) {
  const [onLight, setOnLight] = useState(!isDarkHeroRoute);

  useEffect(() => {
    if (!isDarkHeroRoute) {
      setOnLight(true);
      return undefined;
    }

    const update = () => {
      const darkHero = document.querySelector('[data-nav-dark-zone]');
      if (!darkHero) {
        setOnLight(window.scrollY > 120);
        return;
      }
      const rect = darkHero.getBoundingClientRect();
      // Switch to light nav theme once the dark hero scrolls past the header line
      setOnLight(rect.bottom <= 78);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isDarkHeroRoute]);

  return onLight;
}
