import React from 'react';
import { ArrowRight } from 'lucide-react';
import { scrollToId } from '../lib/hooks';

export default function Chocolate() {
  return (
    <section className="chocolate" id="chocolate">
      <div className="chocolate-head mono-label">
        <span>06 / THE CHOCOLATE STORY</span>
        <span>SMALL GESTURE / BIG FEELING</span>
      </div>
      <div className="chocolate-layout">
        <figure className="chocolate-card">
          <img src={`${import.meta.env.BASE_URL}assets/images/chocolate.jpeg`} alt="The chocolate from the night shift" />
          <figcaption>THE CHOCOLATE YOU GAVE ME</figcaption>
        </figure>
        <div className="chocolate-copy">
          <span className="mono-label">A LITTLE KINDNESS</span>
          <h2>She handed me<br /><em>a small chocolate</em><br />in the middle of a night shift.</h2>
          <p>I was tired and hungry, half-lost in the quiet. Then that little chocolate arrived from you — and I was really, really happy. For a moment the whole long night felt warm and light.</p>
          <p className="chocolate-kicker">Such a tiny thing. I have never forgotten it.</p>
          <button className="chocolate-next" onClick={() => scrollToId('transmission')}>
            A LITTLE VIDEO IS NEXT <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
