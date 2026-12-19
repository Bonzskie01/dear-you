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
  to_name: 'My love', from_name: 'Me', title: 'Open when you miss me',
  body: "I wanted to write this down because some things sound better on paper.\n\nYou make ordinary days feel like something worth keeping. Thank you for being exactly who you are.\n\nAlways yours,",
  theme: 'rose', font: 'hand', accent: '', seal: '♥', hearts: true, bg_image: '', photos: [],
};
