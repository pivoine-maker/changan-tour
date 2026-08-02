import { createKeyboardMoveState, getKeyboardMoveIntent, moveWithRoadSnap, zoomCameraDistance } from './inputControls';

describe('input controls', () => {
  it('tracks WASD key state and exposes movement intent', () => {
    const state = createKeyboardMoveState();
    state.setKey('KeyW', true);
    state.setKey('KeyD', true);

    expect(getKeyboardMoveIntent(state)).toEqual({ forward: 1, turn: 1, active: true });

    state.setKey('KeyW', false);
    state.setKey('KeyD', false);
    state.setKey('KeyS', true);
    state.setKey('KeyA', true);

    expect(getKeyboardMoveIntent(state)).toEqual({ forward: -1, turn: -1, active: true });
  });

  it('moves along traveler heading while snapping to the nearest road corridor', () => {
    const result = moveWithRoadSnap(
      { x: 194, z: 80, heading: 0 },
      { forward: 1, turn: 0, active: true },
      1,
      [{ id: 'road', x: 194, z: 96 }]
    );

    expect(result.x).toBe(194);
    expect(result.z).toBeGreaterThan(80);
    expect(result.z).toBeLessThanOrEqual(96);
    expect(result.heading).toBeCloseTo(0);
  });

  it('turns in place without drifting when no forward input is active', () => {
    const result = moveWithRoadSnap(
      { x: 194, z: 80, heading: 0 },
      { forward: 0, turn: 1, active: true },
      1,
      [{ id: 'road', x: 194, z: 80 }]
    );

    expect(result.x).toBe(194);
    expect(result.z).toBe(80);
    expect(result.heading).toBeGreaterThan(0);
  });

  it('zooms camera distance by button direction using the existing clamp', () => {
    expect(zoomCameraDistance(300, 'in')).toBe(260);
    expect(zoomCameraDistance(300, 'out')).toBe(340);
    expect(zoomCameraDistance(130, 'in')).toBe(120);
  });
});
