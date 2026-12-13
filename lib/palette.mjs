// Colour roles used by the renderer. Index 0 is the background; templates paint with
// tag(1..7, light), which maps to the roles below in order. Override any role per scene.
export const ROLES = ['background', 'shadow', 'body', 'highlight', 'focus', 'structure', 'caption', 'accent'];

export const PALETTE = {
  background: '#2c2b26', // near-black, warm
  shadow: '#629887',     // 1 dark green planes
  body: '#b7e396',       // 2 main surface
  highlight: '#dff3d1',  // 3 lit surface, code letters
  focus: '#ffe292',      // 4 numbers and focal points
  structure: '#78dedc',  // 5 moving structure, labels
  caption: '#faf9f5',    // 6 captions
  accent: '#fcbe7c',     // 7 warm accent
};
