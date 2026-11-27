import { useEffect, useRef, useState } from 'react';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

export function useIsMobile() {
  const [mobile, setMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(max-width: 768px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return mobile;
}

export function usePointer() {
  const pointer = useRef({ x: 0, y: 0, px: 0, py: 0, down: false });
  useEffect(() => {
    const move = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.current.px = e.clientX / window.innerWidth;
      pointer.current.py = e.clientY / window.innerHeight;
    };
    const down = () => { pointer.current.down = true; };
    const up = () => { pointer.current.down = false; };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);
  return pointer;
}

export function useSectionProgress(ref) {
  const progress = useRef(0);
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const value = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
      progress.current = value;
      setDisplay((prev) => (Math.abs(prev - value) > 0.008 ? value : prev));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
  return [progress, display];
}

export function useVisible(ref, rootMargin = '200px') {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return visible;
}

export function scrollToId(id, { instant = false } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const top = el.getBoundingClientRect().top + window.scrollY;
  if (instant || reduced || coarse) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = previous;
    return;
  }
  window.scrollTo({ top, behavior: 'smooth' });
}

export function useVideoPoster(src) {
  const [poster, setPoster] = useState(null);
  useEffect(() => {
    let cancelled = false;
    const v = document.createElement('video');
    v.muted = true;
    v.preload = 'auto';
    v.playsInline = true;
    v.src = src;
    const capture = () => {
      if (cancelled) return;
      try {
        const c = document.createElement('canvas');
        c.width = 480;
        c.height = Math.round(480 * (v.videoHeight / v.videoWidth || 0.6));
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        setPoster(c.toDataURL('image/jpeg', 0.72));
      } catch { /* poster is decorative */ }
    };
    v.addEventListener('loadeddata', () => { try { v.currentTime = Math.min(0.2, v.duration || 0.2); } catch { capture(); } });
    v.addEventListener('seeked', capture);
    v.addEventListener('error', () => setPoster(null));
    return () => { cancelled = true; v.src = ''; };
  }, [src]);
  return poster;
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
