import React from 'react';
import { ArrowDown, Gift } from 'lucide-react';
import { scrollToId } from '../lib/hooks';

export default function LittleSurprise() {
  return (
    <section className="little-surprise" id="little-surprise">
      <div className="little-surprise-head mono-label">
        <span>01 / A LITTLE SURPRISE</span>
        <span>BEFORE THE DOOR</span>
      </div>
      <div className="little-surprise-card">
        <span className="little-surprise-icon"><Gift size={30} /></span>
        <h2>Something small<br /><em>for you.</em></h2>
        <p>Before the secret door, I just wanted you to know this: today is yours, and every little thing in here was made with you in mind.</p>
        <button onClick={() => scrollToId('opening')}>
          OPEN THE NEXT LITTLE THING <ArrowDown size={16} />
        </button>
      </div>
      <div className="little-surprise-foot mono-label">
        <span>ONE MORE SCROLL</span>
        <span>THE STORY STARTS NEXT</span>
      </div>
    </section>
  );
}
