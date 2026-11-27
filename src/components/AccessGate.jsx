import React, { useCallback, useEffect, useState } from 'react';
import { CornerDownLeft, Delete, HelpCircle, LockKeyhole, ShieldCheck } from 'lucide-react';
import { sound } from '../lib/audio';
import { scrollToId } from '../lib/hooks';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];

export default function AccessGate({ unlocked, unlocking, onUnlock }) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('idle');
  const [clue, setClue] = useState(false);

  const verify = useCallback((value) => {
    if (value === '1628') {
      setStatus('accepted');
      sound.blip('unlock');
      onUnlock();
    } else {
      setStatus('error');
      sound.blip('error');
      setTimeout(() => { setCode(''); setStatus('idle'); }, 780);
    }
  }, [onUnlock]);

  const append = useCallback((n) => {
    if (status !== 'idle' || unlocked) return;
    sound.blip('key');
    const next = (code + n).slice(-4);
    setCode(next);
    if (next.length === 4) verify(next);
  }, [status, unlocked, code, verify]);

  const erase = useCallback(() => {
    if (status !== 'idle' || unlocked) return;
    sound.blip('tap');
    setCode((prev) => prev.slice(0, -1));
  }, [status, unlocked]);

  useEffect(() => {
    const onKey = (e) => {
      if (unlocked || unlocking) return;
      if (/^[0-9]$/.test(e.key)) append(e.key);
      else if (e.key === 'Backspace') erase();
      else if (e.key === 'Enter' && code.length === 4) verify(code);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [append, erase, verify, code, unlocked, unlocking]);

  const press = (key) => {
    if (key === 'clear') erase();
    else if (key === 'enter') { if (code.length === 4) verify(code); }
    else append(key);
  };

  return (
    <section className={`access ${status === 'error' ? 'error' : ''} ${status === 'accepted' ? 'accepted' : ''}`} id="threshold">
      <div className="access-grid" aria-hidden="true" />
      <div className="access-head">
        <span className="mono-label">03 / A LITTLE DOOR</span>
        <span className="mono-label">DOOR: {unlocked ? 'OPEN' : 'WAITING FOR YOU'}</span>
      </div>

      <div className="access-layout">
        <div className="access-copy">
          <h2>JUST FOR<br /><em>you.</em></h2>
          <p>One small secret stands between you and your birthday surprise. Only you would know the number.</p>
          <div className="access-clue">
            <button onClick={() => { setClue((v) => !v); sound.blip('tap'); }} aria-expanded={clue}>
              <HelpCircle size={14} /> A CLUE, IF YOU NEED ONE
            </button>
            {clue && (
              <div className="clue-reveal">
                <span>THE CLOCK IN THIS ROOM STOPPED AT</span>
                <b>16 : 28</b>
                <span>FOUR DIGITS. NO SEPARATORS.</span>
              </div>
            )}
          </div>
          {unlocked && (
            <button className="access-continue" onClick={() => scrollToId('world')}>
              <ShieldCheck size={16} /> COME ON IN
            </button>
          )}
        </div>

        <div className="access-console">
          <div className="door" aria-hidden="true">
            <div className="door-frame"><i /><i /><i /></div>
            <div className="door-iris"><span /></div>
            <div className="door-keyhole"><i /></div>
            <div className="door-scan" />
          </div>
          <div className="console-panel">
            <div className="console-head">
              <span><LockKeyhole size={13} /> A NOTE ON THE DOOR</span>
              <span>16 : 28</span>
            </div>
            <div className="digit-display" role="status" aria-label={`Code: ${code}`}>
              {[0, 1, 2, 3].map((i) => (
                <b key={i} className={code[i] ? 'filled' : ''}>{code[i] || '·'}</b>
              ))}
            </div>
            <div className="keypad">
              {KEYS.map((k) => (
                <button
                  key={k}
                  onClick={() => press(k)}
                  disabled={unlocked || status !== 'idle'}
                  className={k === 'enter' ? 'key-enter' : k === 'clear' ? 'key-clear' : ''}
                  aria-label={k === 'clear' ? 'Delete' : k === 'enter' ? 'Unlock' : `Digit ${k}`}
                >
                  {k === 'clear' ? <Delete size={17} /> : k === 'enter' ? <CornerDownLeft size={18} /> : k}
                </button>
              ))}
            </div>
            <p className="console-status">
              {unlocked ? 'THE DOOR IS OPEN. HAPPY BIRTHDAY!' : status === 'error' ? 'NOT QUITE — TRY THE MEMORY AGAIN.' : status === 'accepted' ? 'THAT IS THE ONE. COME IN.' : 'ENTER THE MOMENT THE WORLD GOT BRIGHTER.'}
            </p>
          </div>
        </div>
      </div>
      <div className="access-foot mono-label">
        <span>A SMALL MEMORY OPENS THIS DOOR.</span>
        <span>YOU CAN TYPE OR TAP</span>
      </div>
    </section>
  );
}
