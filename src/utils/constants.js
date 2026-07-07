// 1 Three.js unit = 1 foot. Origin (0,0,0) = floor level, front-left (entrance) corner.
// +X = across the 47ft width, +Z = front/entrance (0) to back screen wall (29), +Y = up.

export const FACILITY_WIDTH = 47;
export const FACILITY_DEPTH = 29;
export const LOUNGE_DEPTH = 8;
export const BAY_DEPTH = FACILITY_DEPTH - LOUNGE_DEPTH; // 21
export const BAY_COUNT = 3;
export const BAY_WIDTH = FACILITY_WIDTH / BAY_COUNT; // ~15.667
export const CEILING_HEIGHT = 13;

export const WALL_THICKNESS = 0.35;

// Screen (back wall of each bay)
export const SCREEN_WIDTH = BAY_WIDTH - 0.7;
export const SCREEN_BOTTOM = 0.3;
export const SCREEN_TOP = 10.8;
export const SCREEN_Z = FACILITY_DEPTH - 0.3; // a few inches proud of the back wall

// Hitting mat
export const MAT_WIDTH = 5;
export const MAT_DEPTH = 4;
export const MAT_NEAR_Z = LOUNGE_DEPTH + 6; // 14
export const MAT_FAR_Z = MAT_NEAR_Z + MAT_DEPTH; // 18
export const MAT_CENTER_Z = (MAT_NEAR_Z + MAT_FAR_Z) / 2; // 16
export const MAT_HEIGHT = 0.15;

// Projector: midway between mat center and screen face
export const PROJECTOR_Z = (MAT_CENTER_Z + SCREEN_Z) / 2;
export const PROJECTOR_Y = CEILING_HEIGHT - 1.7;

// Side station
export const STATION_Z = 16;
export const STATION_Y = 3.5;

export function bayXRange(index) {
  return [index * BAY_WIDTH, (index + 1) * BAY_WIDTH];
}

export function bayCenterX(index) {
  return index * BAY_WIDTH + BAY_WIDTH / 2;
}

export const FACILITY_CENTER = {
  x: FACILITY_WIDTH / 2,
  y: CEILING_HEIGHT / 2,
  z: FACILITY_DEPTH / 2,
};
