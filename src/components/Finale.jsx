import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, RotateCcw, Sparkles } from 'lucide-react';
import Fireworks from './Fireworks';
import { WISHES, PARTY_SONG_SRC } from '../lib/data';
import { sound } from '../lib/audio';
import { useReducedMotion } from '../lib/hooks';

gsap.registerPlugin(ScrollTrigger);

export default function Finale({ echoes, burst, onBurst, onNotify, onRestart, soundOn, onFinaleEnter }) {
  const section = useRef(null);
  const partySong = useRef(null);
  const started = useRef(false);
  const reduced = useReducedMotion();
  const [celebrating, setCelebrating] = useState(false);
  const [wish, setWish] = useState('');
  const [charging, setCharging] = useState(false);
  const [chargePct, setChargePct] = useState(0);
  const charge = useRef(0);
  const raf = useRef(0);
  const fired = useRef(false);
  const engraving = useRef(0);
  const aurora = echoes.length >= 2;

  useEffect(() => {
    const celebrate = () => {
      if (started.current) return;
      started.current = true;
      onFinaleEnter?.();
      if (soundOn && partySong.current) {
        if (partySong.current.readyState > 0) partySong.current.currentTime = 0;
        partySong.current.volume = 0.82;
        const playback = partySong.current.play();
        if (playback?.catch) playback.catch(() => {});
      }
      setTimeout(() => { setCelebrating(true); sound.chime(); }, soundOn ? 600 : 0);
      [
        ['THE FINAL CHAPTER', 'This one is just for you.'],
        ['STILL WITH YOU', 'The best bit is right here.'],
        ['ONE WISH LEFT', 'Hold the button, then let it go.'],
      ].forEach(([title, text], i) => {
        setTimeout(() => onNotify(title, text), 1700 + i * 2000);
      });
    };
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top 55%',
        onEnter: celebrate,
        onEnterBack: celebrate,
      });
      if (!reduced) {
        gsap.from('.finale-word', {
          y: 90, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'power4.out',
          scrollTrigger: { trigger: section.current, start: 'top 68%' },
        });
        gsap.from('.finale-detail', {
          y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: section.current, start: 'top 48%' },
        });
      }
    }, section);
    return () => ctx.revert();
  }, [reduced, soundOn, onFinaleEnter, onNotify]);

  const fireWish = () => {
    if (fired.current) return;
    fired.current = true;
    cancelAnimationFrame(raf.current);
    charge.current = 0;
    setChargePct(0);
    setCharging(false);
    setWish(WISHES[Math.floor(Math.random() * WISHES.length)]);
    onBurst();
    sound.blip('launch');
    setTimeout(() => setWish(''), 7000);
  };

  const chargeLoop = () => {
    charge.current = Math.min(1, charge.current + 0.022);
    setChargePct(charge.current);
    if (charge.current < 1) raf.current = requestAnimationFrame(chargeLoop);
    else fireWish();
  };

  const startCharge = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault?.();
    charge.current = 0;
    fired.current = false;
    setChargePct(0);
    setCharging(true);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(chargeLoop);
  };

  const stopCharge = () => {
    cancelAnimationFrame(raf.current);
    if (!fired.current) fireWish();
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const engrave = () => {
    engraving.current += 1;
    if (engraving.current >= 3) {
      engraving.current = 0;
      onBurst();
      sound.blip('echo');
              onNotify('A LITTLE HEART', 'A heart-shaped firework, just because you looked twice.');
    } else sound.blip('tap');
  };

  return (
    <section className={`finale ${celebrating ? 'celebrate' : ''} ${aurora ? 'aurora' : ''}`} id="finale" ref={section}>
      <audio ref={partySong} src={PARTY_SONG_SRC} preload="auto" aria-hidden="true" />
      <div className="finale-bg" aria-hidden="true"><i /><i /><i /></div>
      <Fireworks active={celebrating} burst={burst} reduced={reduced} aurora={aurora} />
      <div className="finale-grid" aria-hidden="true" />

      <div className="finale-head mono-label">
        <span>08 / THE BIG DAY</span>
        <span>{aurora ? 'EXTRA MAGIC / ON' : 'LOVE / ∞'}</span>
      </div>

      <div className="finale-copy">
        <p className="finale-kicker finale-detail">ONE LAST LITTLE THING…</p>
        <h2 className="finale-title">
          <span className="finale-word">HAPPY</span>
          <span className="finale-word serif-word">BIRTHDAY</span>
        </h2>
        <div className="name-lockup finale-detail">
          <b>KIRUBA SHANKARI</b>
          <span>OUR KANNAMMA <i>❤️</i></span>
          <span className="from-name">FROM CHANDRU <i>♥</i></span>
        </div>

        <div className="wish-zone finale-detail">
          <button
            className={`wish-button ${charging ? 'charging' : ''}`}
            style={{ '--charge': `${chargePct * 100}%` }}
            onPointerDown={startCharge}
            onPointerUp={stopCharge}
            onPointerLeave={stopCharge}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !charging) { e.preventDefault(); fireWish(); } }}
            aria-label="Hold and release to make a wish"
          >
            <Sparkles size={17} />
            <span>{charging ? 'KEEP HOLDING…' : 'HOLD & RELEASE TO MAKE A WISH'}</span>
            <i className="charge-fill" />
          </button>
          {wish && <p className="wish-text">{wish}</p>}
        </div>

        <div className="finale-actions finale-detail">
          <button className="finale-replay" onClick={onRestart}>
            <RotateCcw size={14} /> WATCH IT ALL AGAIN
          </button>
          <button className="finale-engrave" onClick={engrave} title="An engraving that looks familiar">
            1628 <ArrowUpRight size={13} />
          </button>
        </div>

        {aurora && <p className="aurora-note finale-detail">YOU FOUND EVERY LITTLE SPARKLE. SOMEHOW, THAT FEELS EXACTLY RIGHT.</p>}
      </div>

      <div className="finale-number" aria-hidden="true">28<i>11</i></div>
      <div className="birthday-stamp" aria-hidden="true">STILL<br />OUR<br />FAVOURITE<br />UNIVERSE</div>
      <div className="finale-footer mono-label">
        <span>MADE WITH LOVE BY CHANDRU</span>
        <span>HAPPY BIRTHDAY, KANNAMMA ♥</span>
      </div>
    </section>
  );
}
