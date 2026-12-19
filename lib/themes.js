export const THEMES = {
  rose:     { label: 'Rose',     bg: '#f3d9d6', paper: '#fffaf4', ink: '#4a2c2f', accent: '#b3263e', env: '#e9b8b4' },
  midnight: { label: 'Midnight', bg: '#14182b', paper: '#f3eee3', ink: '#1f2340', accent: '#c9a24b', env: '#2a3158' },
  sage:     { label: 'Sage',     bg: '#d5dfcf', paper: '#fbf9f1', ink: '#2f3b2c', accent: '#7a3b4f', env: '#aebfa5' },
  sunset:   { label: 'Sunset',   bg: '#f6c9a0', paper: '#fff6ea', ink: '#43261d', accent: '#c8452b', env: '#eaa070' },
};
export const FONTS = {
  hand:  { label: 'Handwritten', css: 'var(--f-hand)' },
  serif: { label: 'Classic serif', css: 'var(--f-serif)' },
  type:  { label: 'Typewriter', css: 'var(--f-type)' },
};
export const SEALS = ['♥', '✿', '★', '☾', '✦'];
export const DEFAULTS = {
  reading_effect: 'type', reading_speed: 'normal', reading_skip: true, reading_sound: false, reading_signature: true, reading_gate: true, reading_scroll: true,
  to_name: '', from_name: '', title: '', body: '', surprise: '', surprise_type: 'gift', surprise_title: '', surprise_question: '', surprise_answer: '', surprise_gate: true, surprise_confetti: true, surprise_hearts: true,
  theme: 'rose', font: 'hand', accent: '', seal: '♥', hearts: true, bg_image: '', photos: [],
};

export const SURPRISES = {none:'No surprise',gift:'Mystery Gift Box',scratch:'Scratch to Reveal',hold:'Hold My Heart',jar:'Love Notes Jar',puzzle:'Love Puzzle',lock:'Unlock My Heart'};

export const REVEALS = {type:'Typewriter Effect',hand:'Handwritten Reveal',magic:'Magical Word Reveal',paragraph:'Paragraph Reveal',cinematic:'Cinematic Reveal',instant:'Instant Reveal'};
