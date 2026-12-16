// Colour roles used by the renderer. Index 0 is the background; templates paint with
// tag(1..7, light), which maps to the roles below in order. Override any role per scene.
// Code Matrix v2.2 brand standard: Noir (#2c2b26) background and code rain stay locked;
// cold-blue accents (BLUEPRINT_ACCENTS) are used for lines, rings, radar, HUD and glow.
export const ROLES = ['background', 'shadow', 'body', 'highlight', 'focus', 'structure', 'caption', 'accent'];

export const PALETTE = {
  background: '#2c2b26', // Noir — locked brand background
  shadow: '#629887',     // 1 dark green planes & code rain body
  body: '#b7e396',       // 2 main surface & code rain head
  highlight: '#dff3d1',  // 3 lit surface, code letters
  focus: '#ffe292',      // 4 numbers and focal points
  structure: '#78dedc',  // 5 moving structure, HUD, labels
  caption: '#faf9f5',    // 6 captions
  accent: '#fcbe7c',     // 7 warm accent
};

export const BLUEPRINT_ACCENTS = {
  background: '#2c2b26', // locked Noir — never replaced
  deep: '#141414',
  rainBody: '#629887',
  rainHead: '#b7e396',
  primary: '#78dedc',    // cold-blue
  secondary: '#71bbde',  // milky-waves
  tertiary: '#6a9bcc',   // windstorm
  lit: '#c4f0f0',        // gentle-cold
  focus: '#ffe292',      // banana-republic
  warning: '#d97757',    // peachy-feeling (sparingly)
  text: '#faf9f5',
};
