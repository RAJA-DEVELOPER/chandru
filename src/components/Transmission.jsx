import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Play, Radio, Signal } from 'lucide-react';
import { VIDEO_SRC } from '../lib/data';
import { sound, } from '../lib/audio';
import { useReducedMotion, useVideoPoster } from '../lib/hooks';

gsap.registerPlugin(ScrollTrigger);

export default function Transmission({ onPlay, onNotify, giftOpened, onOpenGift }) {
  const section = useRef(null);
  const poster = useVideoPoster(VIDEO_SRC);
  const reduced = useReducedMotion();
  const [frameFound, setFrameFound] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.transmission-copy > *', {
        y: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: section.current, start: 'top 72%' },
      });
      gsap.from('.transmission-portal', {
        scale: 0.82, rotate: -8, opacity: 0, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: section.current, start: 'top 70%' },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const open = () => { sound.blip('unlock'); onPlay(); };

  const openGift = () => {
    if (opening || giftOpened) return;
    setOpening(true);
    sound.blip('unlock');
    onNotify('ONE LAST SURPRISE', 'Opening your final gift...');
    setTimeout(() => onNotify('ALMOST THERE', 'The finale is waiting just ahead.'), 950);
    onOpenGift();
  };

  return (
    <section className="transmission" id="transmission" ref={section}>
      <div className="transmission-grid" aria-hidden="true" />
      <div className="transmission-head mono-label">
        <span>07 / A LITTLE VIDEO FOR YOU</span>
        <span><Radio size={12} /> A MESSAGE FROM THE HEART</span>
      </div>

      <div className="transmission-layout">
        <div className="transmission-copy">
          <h2>A LITTLE MESSAGE<br /><em>just for</em><br />YOU.</h2>
          <p>Press play for a small birthday message made with love, just for you.</p>
          <button className="signal-cta" onClick={open}>
            <Play size={17} fill="currentColor" /> WATCH THE SURPRISE <ArrowRight size={15} />
          </button>
          <div className="signal-meter">
            <Signal size={14} />
            <div>{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
            <span>READY WHEN YOU ARE</span>
          </div>
        </div>

        <div className="transmission-portal-wrap">
          <div className="portal-rings" aria-hidden="true"><i /><i /><i /></div>
          <button className="transmission-portal" onClick={open} aria-label="Play the surprise video">
            {poster ? <img src={poster} alt="" /> : <div className="portal-placeholder"><span>A LITTLE PREVIEW IS ON ITS WAY</span><b>28</b></div>}
            <span className="portal-tint" />
            <span className="portal-play"><Play size={24} fill="currentColor" /></span>
            <span className="portal-caption">WATCH THE VIDEO ♥ 00:28</span>
          </button>
          <div className="portal-corner tl" /><div className="portal-corner br" />
          <button
            className={`frame-marker hotspot ${frameFound ? 'found' : ''}`}
            onClick={() => {
              setFrameFound(true);
              sound.blip('echo');
              onNotify('FRAME 028', 'Found it. The best photos are never the posed ones.');
            }}
            aria-label="Inspect frame 28"
            title="Frame 28 looks different"
          >28</button>
        </div>
      </div>

      <div className={`gift-gate ${giftOpened ? 'done' : ''}`}>
        <span className="gift-gate-label mono-label">08 / ONE LAST THING FROM CHANDRU</span>
        <p>Chandru packed one more surprise for you. Open it to see the finale.</p>
        <button
          className={`gift-box ${opening ? 'open' : ''}`}
          onClick={openGift}
          disabled={opening || giftOpened}
          aria-label="Open the final gift"
        >
          <span className="gift-glow" />
          <span className="gift-box-lid" />
          <span className="gift-box-base" />
          <span className="gift-box-ribbon-v" />
          <span className="gift-box-ribbon-h" />
          <span className="gift-box-bow"><i /><i /></span>
        </button>
        <span className="gift-cta mono-label">{giftOpened ? 'OPENING YOUR FINALE...' : 'TAP THE GIFT TO OPEN'}</span>
      </div>

      <div className="transmission-foot mono-label">
        <span>A LITTLE VIDEO / FROM CHANDRU</span>
        <span>PLAY WHEN YOU'RE READY</span>
      </div>
    </section>
  );
}
