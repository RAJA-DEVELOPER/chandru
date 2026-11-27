import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, Maximize2, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { VIDEO_SRC } from '../lib/data';
import { formatTime, useVideoPoster } from '../lib/hooks';

export function UnlockTransition() {
  const root = useRef(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) tl.timeScale(5);
      tl.set('.unlock-bar', { scaleY: 0, transformOrigin: 'center' })
        .set('.unlock-line', { opacity: 0, y: 18 })
        .to('.unlock-bar', { scaleY: 1, duration: 0.55, ease: 'power4.inOut', stagger: 0.05 })
        .to('.unlock-line', { opacity: 1, y: 0, duration: 0.28, stagger: 0.2, ease: 'power2.out' }, '-=0.18')
        .to('.unlock-flash', { opacity: 1, duration: 0.28, ease: 'power2.in' }, '+=0.15')
        .to('.unlock-core', { scale: 1.25, opacity: 0, duration: 0.5, ease: 'power2.out' }, '<')
        .to('.unlock-bar', { scaleY: 0, duration: 0.7, ease: 'power4.inOut', stagger: { each: 0.06, from: 'end' } }, '+=0.18')
        .to('.unlock-flash', { opacity: 0, duration: 0.45 });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="unlock-overlay" ref={root} aria-hidden="true">
      <div className="unlock-bars">
        <i className="unlock-bar" /><i className="unlock-bar" /><i className="unlock-bar" /><i className="unlock-bar" />
      </div>
      <div className="unlock-core">
        <div className="unlock-line"><Check size={20} /> 1628 — THAT'S THE ONE</div>
        <div className="unlock-line"><Sparkles size={20} /> IT'S REALLY YOU</div>
        <div className="unlock-line big">HAPPY BIRTHDAY!</div>
      </div>
      <div className="unlock-flash" />
    </div>
  );
}

export function VideoTheater({ onClose, initiallyMuted = false }) {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(initiallyMuted);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const poster = useVideoPoster(VIDEO_SRC);

  useEffect(() => {
    const v = video.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (v) {
      v.muted = initiallyMuted;
      v.play().catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    }
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.key === 'ArrowRight' && v) v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
      if (e.key === 'ArrowLeft' && v) v.currentTime = Math.max(0, v.currentTime - 5);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      v?.pause();
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };

  const changeMute = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <div className="theater" role="dialog" aria-modal="true" aria-label="Surprise video transmission">
      <button className="theater-backdrop" onClick={onClose} aria-label="Close transmission" />
      <div className="theater-shell">
        <div className="theater-head">
          <div><span>A LITTLE VIDEO / JUST FOR YOU</span><b>MADE WITH LOVE</b></div>
          <button onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <div className="theater-screen">
          <video
            ref={video}
            src={VIDEO_SRC}
            poster={poster || undefined}
            playsInline
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={() => setPlaying(false)}
            onError={() => setError(true)}
            onClick={toggle}
          />
          <div className="theater-scan" aria-hidden="true" />
          <div className="theater-corner tl" /><div className="theater-corner tr" />
          <div className="theater-corner bl" /><div className="theater-corner br" />
          {!playing && !error && (
            <button className="theater-bigplay" onClick={toggle} aria-label="Play transmission">
              <Play size={26} fill="currentColor" />
            </button>
          )}
          {error && (
            <div className="theater-error">
              <b>THE VIDEO COULDN'T LOAD</b>
              <span>Check that public/assets/videos/kannamma-surprise.mp4 exists.</span>
            </div>
          )}
        </div>
        <div className="theater-controls">
          <button onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <span>{formatTime(time)}</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.01"
            value={Math.min(time, duration || 0)}
            onChange={(e) => { if (video.current) video.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }}
            aria-label="Seek video"
          />
          <span>{formatTime(duration)}</span>
          <button onClick={changeMute} aria-label={muted ? 'Unmute' : 'Mute'}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button onClick={() => video.current?.requestFullscreen?.()} aria-label="Fullscreen">
            <Maximize2 size={16} />
          </button>
        </div>
        <div className="theater-foot"><span>28.11 // MADE FOR K.S.</span><span>SPACE TO PAUSE · ARROWS TO SEEK · ESC TO EXIT</span></div>
      </div>
    </div>
  );
}
