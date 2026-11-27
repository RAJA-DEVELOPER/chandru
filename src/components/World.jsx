import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, Move3d, Sparkles } from 'lucide-react';
import ImpossibleRoom from '../three/ImpossibleRoom';
import { ECHOES, PHOTOS } from '../lib/data';
import { scrollToId, useIsMobile, usePointer, useReducedMotion, useSectionProgress, useVisible } from '../lib/hooks';
import { sound } from '../lib/audio';

const CHAPTERS = [
  {
    no: 'MOMENT 01',
    title: 'A ROOM FULL<br />OF WONDER.',
    body: 'Nothing here sits still. Birthdays are allowed to bend the rules a little.',
    tag: 'A LITTLE MAGIC',
  },
  {
    no: 'MOMENT 02',
    title: 'FOUR MOMENTS<br />IN ORBIT.',
    body: 'Reach for the floating fragments. They are pieces of us, kept safe.',
    tag: 'MEMORIES / KEPT',
  },
  {
    no: 'MOMENT 03',
    title: 'KEEP GOING.<br /><em>THE BEST IS AHEAD.</em>',
    body: 'The light at the end is not an exit. It is an invitation.',
    tag: 'SOMETHING GOOD',
  },
];

export default function World({ collectEcho, echoes, onMemory }) {
  const section = useRef(null);
  const chapterRef = useRef(null);
  const pointer = usePointer();
  const [progress, display] = useSectionProgress(section);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const visible = useVisible(section, '0px');
  const active = Math.min(2, Math.floor(display * 3));

  useEffect(() => {
    if (reduced || !chapterRef.current) return;
    const items = chapterRef.current.querySelectorAll('.world-chapter.active > *');
    gsap.fromTo(items, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out' });
  }, [active, reduced]);

  const collect = () => collectEcho('world', ECHOES.world);

  return (
    <section className="world" id="world" ref={section}>
      <div className="world-sticky">
        <div className="world-canvas" aria-hidden="true">
          <ImpossibleRoom
            pointer={pointer}
            progress={progress}
            onOrb={collect}
            onMemory={onMemory}
            found={echoes.includes('world')}
            mobile={mobile}
            reduced={reduced}
            active={visible}
          />
        </div>

        <div className="world-ui">
          <div className="world-head">
            <span className="mono-label">04 / A MAGIC ROOM</span>
            <span className="mono-label">TAKE YOUR TIME, LOOK AROUND</span>
          </div>

          <div className="world-photos">
            <span className="world-photos-label mono-label">FOUR MEMORIES / TAP TO OPEN</span>
            <div className="world-photo-row">
              {PHOTOS.map((src, i) => (
                <button
                  key={src}
                  className="world-photo"
                  style={{ '--tilt': `${[-4, 3, -2, 4][i]}deg` }}
                  onClick={() => { sound.blip('tap'); onMemory(i); scrollToId('memories'); }}
                  aria-label={`Open memory ${i + 1}`}
                >
                  <img src={src} alt="" draggable="false" />
                </button>
              ))}
            </div>
          </div>

          <div className="world-chapters" ref={chapterRef}>
            {CHAPTERS.map((c, i) => (
              <div className={`world-chapter ${i === active ? 'active' : ''}`} key={c.no}>
                <span className="world-fig">{c.no}</span>
                <h2 dangerouslySetInnerHTML={{ __html: c.title }} />
                <p>{c.body}</p>
                <span className="world-tag">{c.tag}</span>
              </div>
            ))}
          </div>

          <div className="world-side">
            <Move3d size={14} />
            <span>MOVE TO LOOK / SCROLL TO EXPLORE</span>
          </div>

          <button
            className={`world-orb-hotspot hotspot ${echoes.includes('world') ? 'found' : ''}`}
            onClick={() => { sound.blip('tap'); collect(); }}
            aria-label="Touch the floating light"
            title="Something is humming over there"
          >
            <Sparkles size={15} />
          </button>

          <div className="world-scrub">
            <div className="scrub-track"><i style={{ transform: `translateX(${display * 100}%)` }} /></div>
            <span>{String(Math.round(display * 100)).padStart(3, '0')}%</span>
            <span>MOMENTS / 03</span>
          </div>

          <div className="world-next" aria-hidden="true">
            <span>SCROLL TO CONTINUE</span>
            <ArrowDown size={15} />
          </div>
        </div>
      </div>
    </section>
  );
}
