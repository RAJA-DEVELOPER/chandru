import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu as MenuIcon, Sparkles, X } from 'lucide-react';
import { sound } from './lib/audio';
import { CHAPTERS, PARTY_SONG_SRC, SONG_SRC } from './lib/data';
import { scrollToId } from './lib/hooks';
import Hero from './components/Hero';
import LittleSurprise from './components/LittleSurprise';
import AccessGate from './components/AccessGate';
import Chocolate from './components/Chocolate';
import Transmission from './components/Transmission';
import { VideoTheater } from './components/Overlays';

const World = React.lazy(() => import('./components/World'));
const MemoryLab = React.lazy(() => import('./components/MemoryLab'));
const Finale = React.lazy(() => import('./components/Finale'));

function Preloader({ onStart }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let value = 0;
    const images = [1, 2, 3, 4].map((i) => {
      const img = new Image();
      img.src = `${import.meta.env.BASE_URL}assets/images/kannamma-${i}.jpg`;
      return img;
    });
    const timer = setInterval(() => {
      value = Math.min(96, value + Math.random() * 13);
      if (!cancelled) setProgress(Math.floor(value));
    }, 90);
    const finish = () => {
      clearInterval(timer);
      if (!cancelled) {
        setProgress(100);
        setTimeout(() => !cancelled && setReady(true), 260);
      }
    };
    const loadTimer = setTimeout(finish, 1500);
    let done = 0;
    images.forEach((img) => {
      const step = () => {
        done += 1;
        if (done === images.length) finish();
      };
      if (img.complete) step();
      else {
        img.onload = step;
        img.onerror = step;
      }
    });
    return () => {
      cancelled = true;
      clearInterval(timer);
      clearTimeout(loadTimer);
    };
  }, []);

  if (hidden) return null;

  const enter = () => {
    setLeaving(true);
    onStart();
    setTimeout(() => setHidden(true), 950);
  };

  return (
    <div className={`preloader ${leaving ? 'leaving' : ''}`} aria-hidden={leaving}>
      <div className="preloader-grid" />
      <div className="preloader-inner">
        <div className="preloader-top">
          <span>KANNAMMA ♥</span>
          <span>A LITTLE SURPRISE / FROM CHANDRU</span>
        </div>
        <div className="preloader-mark">
          <span className="mark-line" />
          <p>A BIRTHDAY FULL OF<br /><em>something good</em> IS LOADING</p>
        </div>
        <div className="preloader-bottom">
          <div className="load-track"><i style={{ width: `${progress}%` }} /></div>
          <div className="load-meta">
            <span>{ready ? 'READY FOR YOU' : 'WRAPPING THE GIFT'}</span>
            <span>{String(progress).padStart(3, '0')}%</span>
          </div>
          {ready && (
            <div className="enter-row">
              <button className="enter-main" onClick={enter}>
                OPEN YOUR SURPRISE <ArrowUpRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia?.('(pointer: fine)').matches;
    if (!fine) return;
    document.body.classList.add('custom-cursor');
    setEnabled(true);
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    let hovering = false;
    const move = (e) => { x = e.clientX; y = e.clientY; };
    const over = (e) => {
      hovering = !!e.target.closest?.('button, a, [data-cursor], input, .hotspot');
    };
    const loop = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%,-50%)`;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%,-50%) scale(${hovering ? 1.9 : 1})`;
        ring.current.classList.toggle('hovering', hovering);
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.body.classList.remove('custom-cursor');
      cancelAnimationFrame(raf);
    };
  }, []);
  if (!enabled) return null;
  return (
    <div className="cursor-layer" aria-hidden="true">
      <span className="cursor-ring" ref={ring} />
      <span className="cursor-dot" ref={dot} />
    </div>
  );
}

function TopBar({ unlocked, echoes, onMenu, menuOpen, progress }) {
  return (
    <header className="topbar">
      <button className="wordmark" onClick={() => scrollToId('little-surprise')} aria-label="Back to the beginning">
        K<span>♥</span>S <i className="wordmark-sub">HAPPY BIRTHDAY</i>
      </button>
      <div className="system-line">
        <span>BIRTHDAY MODE</span>
        <b className={unlocked ? 'live' : ''}>{unlocked ? 'LIVE' : 'GETTING READY'}</b>
        <span className="system-code">28 · 11</span>
      </div>
      <div className="topbar-actions">
        <span className="echo-counter" title="Little surprises found">
          <Sparkles size={12} /> {echoes.length}<i>/2</i>
        </span>
        <button className="icon-button menu-button" onClick={onMenu} aria-label={menuOpen ? 'Close index' : 'Open index'}>
          {menuOpen ? <X size={16} /> : <MenuIcon size={16} />}
        </button>
      </div>
      <div className="top-progress"><i style={{ transform: `scaleX(${progress})` }} /></div>
    </header>
  );
}

function Menu({ open, unlocked, giftOpened, onClose }) {
  return (
    <div className={`index-menu ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="index-menu-inner">
        <div className="index-menu-head">
          <span>BIRTHDAY TOUR / JUMP TO A MOMENT</span>
          <button onClick={onClose} aria-label="Close index"><X size={18} /></button>
        </div>
        <nav>
          {CHAPTERS.map((c, i) => {
            const locked = (!unlocked && i > 1) || (c.id === 'finale' && !giftOpened);
            return (
              <button
                key={c.id}
                className={locked ? 'locked' : ''}
                disabled={locked}
                onClick={() => { onClose(); scrollToId(c.id); }}
              >
                <span>{c.n}</span>
                <em>{locked ? 'ACCESS REQUIRED' : c.label}</em>
                <ArrowUpRight size={15} />
              </button>
            );
          })}
        </nav>
        <div className="index-menu-foot">MADE WITH LOVE BY CHANDRU.</div>
      </div>
    </div>
  );
}

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 5200);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  return (
    <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
      <span className="toast-icon"><Sparkles size={17} /></span>
      <div>
        <b>{toast?.title || 'A LITTLE NOTE'}</b>
        <p>{toast?.text || ''}</p>
      </div>
      <button onClick={onClose} aria-label="Dismiss"><X size={14} /></button>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [echoes, setEchoes] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('kannamma-echoes') || '[]'); }
    catch { return []; }
  });
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theater, setTheater] = useState(false);
  const [memoryIndex, setMemoryIndex] = useState(0);
  const [burst, setBurst] = useState(0);
  const [progress, setProgress] = useState(0);
  const [giftOpened, setGiftOpened] = useState(false);
  const buffer = useRef('');
  const song = useRef(null);
  const partySong = useRef(null);

  const notify = useCallback((title, text) => setToast({ title, text }), []);

  const collectEcho = useCallback((key, text) => {
    setEchoes((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      sessionStorage.setItem('kannamma-echoes', JSON.stringify(next));
      sound.blip('echo');
          notify(`SPARKLE ${next.length} / 2 FOUND`, text);
          if (next.length >= 2) {
            setTimeout(() => notify('EXTRA MAGIC', 'You found every little sparkle. The universe kept your secrets after all.'), 1400);
          }
      return next;
    });
  }, [notify]);

  const unlock = useCallback(() => {
    if (unlocking || unlocked) return;
    sound.blip('unlock');
    if (soundOn && song.current) {
      if (song.current.readyState > 0) song.current.currentTime = 0;
      song.current.volume = 0.72;
      const playback = song.current.play();
      if (playback?.catch) playback.catch(() => {});
    }
    setUnlocking(true);
    setTimeout(() => {
      setUnlocked(true);
      document.body.dataset.unlocked = 'true';
      sound.setMood(2);
    }, 900);
    setTimeout(() => setUnlocking(false), 2050);
  }, [unlocking, unlocked, soundOn]);

  useEffect(() => {
    if (!unlocked) return;
    let tries = 0;
    let timer;
    const go = () => {
      const el = document.getElementById('world');
      if (!el && tries < 40) {
        tries += 1;
        timer = setTimeout(go, 100);
        return;
      }
      if (!el) return;
      scrollToId('world', { instant: true });
      setTimeout(() => scrollToId('world', { instant: true }), 250);
    };
    timer = setTimeout(go, 60);
    return () => clearTimeout(timer);
  }, [unlocked]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!started) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [started, unlocked]);

  useEffect(() => {
    if (!giftOpened) return;
    const timer = setTimeout(() => scrollToId('finale'), 700);
    return () => clearTimeout(timer);
  }, [giftOpened]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setTheater(false); setMenuOpen(false); }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      buffer.current = (buffer.current + (e.key || '').toLowerCase()).slice(-12);
      if (buffer.current.endsWith('kannamma')) {
        buffer.current = '';
        setBurst((b) => b + 1);
        sound.blip('echo');
        notify('NAME RECOGNIZED', 'The universe knows who this is. Happy birthday, Kannamma.');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notify]);

  useEffect(() => {
    if (!unlocked) return;
    const ids = ['little-surprise', 'opening', 'threshold', 'world', 'memories', 'chocolate', 'transmission', 'finale'];
    let last = -1;
    const onScroll = () => {
      const middle = window.innerHeight * 0.5;
      let found = 0;
      ids.forEach((id, i) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (rect && rect.top <= middle && rect.bottom > middle) found = i;
      });
      if (found !== last) {
        last = found;
        sound.setMood(Math.min(4, Math.max(0, found - 2)));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [unlocked]);

  const onStart = () => {
    sound.start();
    setStarted(true);
  };

  const stopCreationSong = useCallback(() => {
    if (song.current) song.current.pause();
  }, []);

  const openGift = useCallback(() => {
    stopCreationSong();
    if (soundOn && partySong.current) {
      if (partySong.current.readyState > 0) partySong.current.currentTime = 0;
      partySong.current.volume = 0.82;
      const playback = partySong.current.play();
      if (playback?.catch) playback.catch(() => {});
    }
    setGiftOpened(true);
  }, [soundOn, stopCreationSong]);

  const restart = useCallback(() => {
    if (partySong.current) {
      partySong.current.pause();
      partySong.current.currentTime = 0;
    }
    scrollToId('little-surprise');
  }, []);

  return (
    <>
      <audio ref={song} src={SONG_SRC} preload="auto" aria-hidden="true" />
      <audio ref={partySong} src={PARTY_SONG_SRC} preload="auto" aria-hidden="true" />
      <Preloader onStart={onStart} />
      <div className={`site ${unlocked ? 'is-unlocked' : ''}`}>
        <div className="atmosphere" aria-hidden="true"><i className="grain" /><i className="scanlines" /><i className="vignette" /></div>
        <Cursor />
        <TopBar
          unlocked={unlocked}
          echoes={echoes}
          onMenu={() => setMenuOpen((v) => !v)}
          menuOpen={menuOpen}
          progress={progress}
        />
        <Menu open={menuOpen} unlocked={unlocked} giftOpened={giftOpened} onClose={() => setMenuOpen(false)} />
        <main>
          <LittleSurprise />
          <Hero
            started={started}
            collectEcho={collectEcho}
            echoes={echoes}
            onEnter={() => scrollToId('threshold')}
          />
          <AccessGate unlocked={unlocked} unlocking={unlocking} onUnlock={unlock} />
          {unlocked && (
            <React.Suspense fallback={            <div className="reality-loading" aria-hidden="true">GETTING THE PARTY READY<span>♥</span></div>}>
              <World collectEcho={collectEcho} echoes={echoes} onMemory={(i) => { setMemoryIndex(i); scrollToId('memories'); }} />
              <MemoryLab index={memoryIndex} onIndex={setMemoryIndex} />
              <Chocolate />
              <Transmission
                onPlay={() => setTheater(true)}
                onNotify={notify}
                giftOpened={giftOpened}
                onOpenGift={openGift}
              />
              {giftOpened && (
                <Finale
                  echoes={echoes}
                  burst={burst}
                  onBurst={() => setBurst((b) => b + 1)}
                  onNotify={notify}
                  onRestart={restart}
                  soundOn={soundOn}
                  onFinaleEnter={stopCreationSong}
                />
              )}
            </React.Suspense>
          )}
        </main>
        <footer className="site-footer">
          <span>KS — 1628</span>
          <span>A BIRTHDAY PLACE FOR A VERY REAL PERSON.</span>
          <span>28 · 11 · 04</span>
        </footer>
      </div>
      {theater && <VideoTheater onClose={() => setTheater(false)} initiallyMuted={!soundOn} />}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
