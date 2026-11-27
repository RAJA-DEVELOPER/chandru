import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import MemoryLens from '../three/MemoryLens';
import { MEMORIES } from '../lib/data';
import { sound } from '../lib/audio';
import { scrollToId, useIsMobile, useReducedMotion, useSectionProgress, useVisible } from '../lib/hooks';

gsap.registerPlugin(ScrollTrigger);

export default function MemoryLab({ index, onIndex }) {
  const section = useRef(null);
  const caption = useRef(null);
  const lens = useRef(null);
  const axis = useRef(null);
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const hold = useRef(false);
  const [secret, setSecret] = useState(false);
  const [, display] = useSectionProgress(section);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const visible = useVisible(section, '0px');
  const active = Math.min(3, Math.max(0, Math.floor(display * 4 + 0.001)));

  useEffect(() => { onIndex(active); }, [active, onIndex]);

  useEffect(() => {
    if (reduced || !caption.current) return;
    gsap.fromTo(caption.current.children, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
  }, [active, reduced]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.memory-progress i', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
      });
    }, section);
    return () => ctx.revert();
  }, []);

  const move = (e) => {
    const rect = lens.current?.getBoundingClientRect();
    if (!rect) return;
    mouse.current.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    mouse.current.y = 1 - Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    if (axis.current) {
      axis.current.textContent = `X ${String(Math.round(mouse.current.x * 100)).padStart(2, '0')} / Y ${String(Math.round((1 - mouse.current.y) * 100)).padStart(2, '0')}`;
    }
  };

  const goTo = (i) => {
    const el = section.current;
    if (!el) return;
    const top = el.offsetTop;
    const span = el.offsetHeight - window.innerHeight;
    const target = top + (span * (i + 0.08)) / 4;
    window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
  };

  const memory = MEMORIES[active];

  return (
    <section className={`memory-lab ${active === 3 ? 'last-memory' : ''}`} id="memories" ref={section}>
      <div className="memory-sticky">
        <div className="memory-head">
          <span className="mono-label">05 / LITTLE MEMORIES</span>
          <span className="mono-label">FOUR FRAGMENTS / ONE BOND</span>
        </div>

        <div className="memory-rail">
          {MEMORIES.map((m, i) => (
            <button key={m.code} className={i === active ? 'active' : ''} onClick={() => goTo(i)} aria-label={`Open memory ${i + 1}`}>
              <i />{m.code}
            </button>
          ))}
        </div>

        <div
          className={`lens-frame mode-${active}`}
          ref={lens}
          onPointerMove={move}
          onPointerLeave={() => { mouse.current.x = 0.5; mouse.current.y = 0.5; }}
        >
          <div className="lens-canvas">
            <MemoryLens
              index={active}
              mouse={mouse}
              hold={hold}
              reduced={reduced}
              mobile={mobile}
              active={visible}
            />
          </div>
          <div className="lens-brackets" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="lens-label"><span>{memory.code}</span><b>{memory.title}</b></div>
          <div className="lens-axis" ref={axis} aria-hidden="true">X 50 / Y 50</div>
          <button
            className={`lens-secret hotspot ${secret ? 'found' : ''}`}
            onClick={() => { setSecret(true); sound.blip('echo'); }}
            aria-label="Reveal a hidden note on the frame"
            title="There is a scratch on the glass"
          >
            <Sparkles size={13} />
          </button>
          {secret && <div className="lens-secret-note">THE GLASS REMEMBERS WHO HELD IT.</div>}
        </div>

        <div className="memory-caption" ref={caption}>
          <span>NO. {String(active + 1).padStart(2, '0')} — A MOMENT WITH KANNAMMA</span>
          <h2>{memory.title}</h2>
          <p>{memory.note}</p>
          <small>{memory.detail}</small>
        </div>

        <div className="memory-controls">
          <button onClick={() => goTo((active + 3) % 4)} aria-label="Previous memory"><ArrowLeft size={18} /></button>
          <span>{String(active + 1).padStart(2, '0')} <i>/</i> 04</span>
          <button onClick={() => goTo((active + 1) % 4)} aria-label="Next memory"><ArrowRight size={18} /></button>
        </div>

        <div className="memory-progress"><i /></div>
        <div className="memory-foot mono-label"><span>SCROLL THROUGH THE MOMENTS</span><span>FOUR WAYS TO SEE THE SAME BOND</span></div>
        {active === 3 && (
          <button className="memory-big-next" onClick={() => scrollToId('chocolate')}>
            <span>ONE MORE LITTLE THING FOR YOU</span><ArrowRight size={16} />
          </button>
        )}
      </div>
    </section>
  );
}
