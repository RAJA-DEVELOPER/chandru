const BASE = import.meta.env.BASE_URL;

export const PHOTOS = [1, 2, 3, 4].map((i) => `${BASE}assets/images/kannamma-${i}.jpg`);
export const VIDEO_SRC = `${BASE}assets/videos/kannamma-surprise.mp4`;
export const SONG_SRC = `${BASE}assets/audio/kannamma-song.mp3`;
export const PARTY_SONG_SRC = `${BASE}assets/audio/whatsapp-status.mp3`;

export const MEMORIES = [
  {
    code: 'K—001',
    title: 'ECHO CHAMBER',
    note: 'Your laughter comes back to me long after the room goes quiet.',
    detail: 'The sound of home, on repeat.',
    mode: 0,
    rotate: 0,
  },
  {
    code: 'K—002',
    title: 'COLOURS OF US',
    note: 'The afternoon split into colours, and every one of them looked like us.',
    detail: 'Two people, one frame of light.',
    mode: 1,
    rotate: 0,
  },
  {
    code: 'K—003',
    title: 'FULL FRAME',
    note: 'Turned the frame the right way, so you can see us properly.',
    detail: 'The same bond, right side up.',
    mode: 2,
    rotate: 0,
  },
  {
    code: 'K—004',
    title: 'SOFT FOCUS',
    note: 'Some light needs no sharpening. With you, I never needed to explain.',
    detail: 'My sister, exactly as she felt.',
    mode: 3,
    rotate: 0,
  },
];

export const WISHES = [
  'May the universe keep making excuses to put you in the middle of the frame.',
  'May your next year be loud with laughter and soft with rest.',
  'May every room you enter become slightly warmer because you were in it.',
  'May the people who love you say it more often than they think it.',
  'May the little things keep finding you — the songs, the light, the perfect timing.',
  'May you always be this easy to remember.',
  'May you always be the person who turns a hungry night shift into something sweet.',
];

export const ECHOES = {
  hero: 'SPARKLE 01 — "The magic was never a glitch. It was you."',
  world: 'SPARKLE 02 — "Some paths are not circles. They lead home."',
};

export const CHAPTERS = [
  { n: '01', id: 'little-surprise', label: 'A little surprise' },
  { n: '02', id: 'opening', label: 'The beginning' },
  { n: '03', id: 'threshold', label: 'A little door' },
  { n: '04', id: 'world', label: 'The magic room' },
  { n: '05', id: 'memories', label: 'Little memories' },
  { n: '06', id: 'chocolate', label: 'The chocolate' },
  { n: '07', id: 'transmission', label: 'A little video' },
  { n: '08', id: 'finale', label: 'The big day' },
];
