import {
  clampCameraDistance,
  clampCameraPitch,
  getTravelerCameraRig,
  getNpcCameraRig,
  getNextNpcIndex,
  getDefaultCameraRig,
  panTopDownMapTarget,
  panCameraTarget,
  shouldFollowTraveler,
  updateFollowTarget
} from './cameraControls';

describe('camera controls', () => {
  it('keeps zoom in map-readable bird-eye range', () => {
    expect(clampCameraDistance(8)).toBe(120);
    expect(clampCameraDistance(300)).toBe(300);
    expect(clampCameraDistance(1000)).toBe(900);
  });

  it('locks pitch to a top-down map view', () => {
    expect(clampCameraPitch(0.12)).toBe(Math.PI / 2);
    expect(clampCameraPitch(1.4)).toBe(Math.PI / 2);
  });

  it('defaults to a north-up bird-eye overview camera', () => {
    expect(getDefaultCameraRig()).toEqual({ yaw: 0, pitch: Math.PI / 2, distance: 760 });
  });

  it('centers the map over the traveler for locate mode', () => {
    expect(getTravelerCameraRig({ x: 194, y: 0.9, z: 164 }, 0)).toEqual({
      target: { x: 194, y: 0, z: 164 },
      yaw: 0,
      pitch: Math.PI / 2,
      distance: 220
    });
  });

  it('centers the map over NPCs', () => {
    expect(getNpcCameraRig({ x: -25, y: 1.35, z: 8 })).toEqual({
      target: { x: -25, y: 0, z: 8 },
      yaw: 0,
      pitch: Math.PI / 2,
      distance: 180
    });
  });

  it('keeps west-gate NPC locate mode as a top-down map center', () => {
    expect(getNpcCameraRig({ x: -34, y: 1.35, z: 0 })).toEqual({
      target: { x: -34, y: 0, z: 0 },
      yaw: 0,
      pitch: Math.PI / 2,
      distance: 180
    });
  });

  it('supports hybrid follow mode after manual camera movement', () => {
    expect(shouldFollowTraveler({ manuallyExploring: false, followTraveler: true })).toBe(true);
    expect(shouldFollowTraveler({ manuallyExploring: true, followTraveler: true })).toBe(false);
    expect(shouldFollowTraveler({ manuallyExploring: false, followTraveler: false })).toBe(false);
  });

  it('cycles NPC index with wrapping', () => {
    expect(getNextNpcIndex(-1, 5)).toBe(0);
    expect(getNextNpcIndex(0, 5)).toBe(1);
    expect(getNextNpcIndex(4, 5)).toBe(0);
    expect(getNextNpcIndex(0, 0)).toBe(-1);
  });

  it('smoothly blends target toward traveler while following', () => {
    expect(updateFollowTarget({ x: 0, y: 0, z: 0 }, { x: 20, y: 1.2, z: -10 }, 0.25)).toEqual({
      x: 5,
      y: 0.3,
      z: -2.5
    });
  });

  it('pans the observation target relative to camera yaw', () => {
    const panned = panCameraTarget({ x: 0, y: 0, z: 0 }, 20, -10, 0, 100);

    expect(panned.x).toBeCloseTo(-4);
    expect(panned.y).toBe(0);
    expect(panned.z).toBeCloseTo(-2);
  });

  it('pans a north-up map without changing its view angle', () => {
    expect(panTopDownMapTarget({ x: 194, y: 0, z: 0 }, 25, 10, 500)).toEqual({
      x: 169,
      y: 0,
      z: -10
    });
  });
});
