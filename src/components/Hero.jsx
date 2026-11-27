import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useIsMobile, usePointer, useReducedMotion, useVisible } from '../lib/hooks';
import { sound } from '../lib/audio';
import { ECHOES } from '../lib/data';
import { ArrowDown, Crosshair, Radio, Sparkles } from 'lucide-react';

const HeroBackdrop = lazy(() => import('../three/HeroBackdrop'));

function fitTitle(width) {
  if (width < 420) return 40;
  if (width < 640) return 52;
  if (width < 900) return 62;
  if (width < 1200) return 78;
  return Math.min(130, width * 0.072);
}


export default function Hero({ started, collectEcho, echoes, onEnter }) {
  const section = useRef(null);
  const pointer = usePointer();
  const glitch = useRef(0);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const visible = useVisible(section, '120px');
  const [glitching, setGlitching] = useState(false);
  const [log, setLog] = useState(0);
  const [vw, setVw] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1440));
  const logs = [
    'TODAY IS ALL ABOUT YOU',
    'A LITTLE MAGIC IS ON ITS WAY',
    'KANNAMMA IS NOT A COINCIDENCE',
    'FOUR MEMORIES, ONE VERY GOOD STORY',
    'SOMETHING SWEET IS BEHIND THE DOOR',
  ];

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const burst = () => {
      glitch.current = 0.85;
      setGlitching(true);
      setTimeout(() => setGlitching(false), 260);
    };
    const loop = setTimeout(function schedule() {
      burst();
      setTimeout(schedule, 5000 + Math.random() * 7000);
    }, 3200);
    return () => clearTimeout(loop);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setLog((v) => (v + 1) % logs.length), 2600);
    return () => clearInterval(t);
  }, [reduced, logs.length]);

  const poke = () => {
    glitch.current = 1;
    sound.blip('tap');
  };

  return (
    <section
      className={`hero ${started ? 'awake' : ''} ${glitching ? 'glitching' : ''}`}
      id="opening"
      ref={section}
      onPointerDown={poke}
    >
      <div className="hero-canvas" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroBackdrop pointer={pointer} glitch={glitch} reduced={reduced} mobile={mobile} visible={visible} />
        </Suspense>
      </div>
      <div className="hero-frame" aria-hidden="true"><i /><i /><i /><i /></div>

      <div className="hero-meta hero-meta-top">
        <span><Radio size={12} /> A LITTLE SURPRISE / 001</span>
        <span>28 NOV 2004 — YOUR DAY</span>
      </div>

      <div className="hero-center">
        <p className="hero-overline">SOMETHING LOVELY IS WAITING FOR YOU</p>
        <h1
          className="hero-title"
          data-text="KANNAMMA"
          aria-label="Kannamma"
          style={{ fontSize: `${Math.min(fitTitle(vw), (vw - 2 * (vw < 640 ? 0.03 : vw < 900 ? 0.06 : 0.04) * vw) * (vw < 640 ? 0.075 : vw < 900 ? 0.095 : 0.085))}px` }}
        >
          {'KANNAMMA'.split('').map((ch, i) => (
            <span className="hero-letter" key={`${ch}-${i}`} style={{ '--i': i }}>{ch}</span>
          ))}
          <span className="hero-cursor" aria-hidden="true">_</span>
        </h1>
        <div className="hero-subrow">
          <p className="hero-sub">Today the world bends a little closer to you.<br /><em>Happy birthday, Kannamma.</em></p>
          <div className="hero-id">
            <span>BIRTHDAY GIRL</span>
            <b>KIRUBA SHANKARI</b>
            <span>KANNAMMA ♥</span>
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <div className="hero-log"><Crosshair size={12} /><span>{logs[log]}</span><i className="log-bars" /></div>
        <button className="hero-scroll" onClick={onEnter}>
          <span>CONTINUE TO THE DOOR</span>
          <ArrowDown size={16} />
        </button>
      </div>

      <button
        className={`hero-echo hotspot ${echoes.includes('hero') ? 'found' : ''}`}
        onClick={() => collectEcho('hero', ECHOES.hero)}
        aria-label="Find a little sparkle in the corner"
        title="A little sparkle"
      >
        <Sparkles size={14} />
      </button>
      <div className="hero-coordinate">11°00′N / 76°58′E — SOMEWHERE REAL</div>
    </section>
  );
}
