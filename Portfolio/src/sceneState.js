// Mutable scroll targets shared with the lazy-loaded WebGL scene. ScrollTrigger
// writes into this object; useFrame reads it without re-rendering React on scroll.
export const sceneState = {
  target: {
    x: 2.45,
    y: 0.5,
    z: -0.5,
    scale: 1,
    rotation: 0,
    morph: 0.18,
    cameraX: 0,
    cameraY: 0,
    cameraZ: 8,
  },
  pointer: { x: 0, y: 0 },
};

// Stops are interpolated at the actual document positions of each section,
// including ScrollTrigger's pin spacer, so the sculpture never jumps at a cut.
export const sceneStops = [
  { id: 'hero', x: 2.45, y: 0.5, z: -0.5, scale: 1, rotation: 0, morph: 0.18, cameraX: 0, cameraY: 0, cameraZ: 8 },
  { id: 'projects', x: -2.15, y: -0.45, z: -1.25, scale: 0.72, rotation: 2.1, morph: 0.55, cameraX: -0.12, cameraY: 0.08, cameraZ: 8.6 },
  { id: 'about', x: 2.35, y: -0.35, z: -0.8, scale: 0.82, rotation: 3.9, morph: 0.88, cameraX: 0.12, cameraY: -0.06, cameraZ: 8.2 },
  { id: 'principles', x: -2.3, y: 0.25, z: -1.5, scale: 0.66, rotation: 5.4, morph: 0.62, cameraX: -0.09, cameraY: 0.04, cameraZ: 8.7 },
  { id: 'skills', x: 2.15, y: 0.42, z: -1.25, scale: 0.62, rotation: 6.9, morph: 0.36, cameraX: 0.09, cameraY: 0.06, cameraZ: 8.8 },
  { id: 'roadmap', x: -2.05, y: -0.15, z: -1.35, scale: 0.74, rotation: 8.4, morph: 0.82, cameraX: -0.1, cameraY: -0.04, cameraZ: 8.4 },
  { id: 'experience', x: 2.4, y: 0.05, z: -1.5, scale: 0.65, rotation: 9.8, morph: 0.66, cameraX: 0.08, cameraY: 0, cameraZ: 8.5 },
  { id: 'education', x: -2.25, y: 0.15, z: -1.75, scale: 0.58, rotation: 11.1, morph: 0.38, cameraX: -0.06, cameraY: 0.04, cameraZ: 8.9 },
  { id: 'faq', x: 2.2, y: -0.25, z: -1.45, scale: 0.64, rotation: 12.2, morph: 0.52, cameraX: 0.06, cameraY: -0.03, cameraZ: 8.6 },
  { id: 'contact', x: 1.95, y: 0.1, z: -0.3, scale: 1.1, rotation: 13.8, morph: 0.68, cameraX: 0, cameraY: 0, cameraZ: 8 },
];
