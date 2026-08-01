import { getWorldCenter, westMarketWorld } from '../data/world';
import { createAvenueSurfaceSpecs, getWorldSurfaceLayout } from './WestMarketScene';

describe('west market scene layout', () => {
  it('centers the board and walk plane on the asymmetric eastward expansion', () => {
    const layout = getWorldSurfaceLayout(westMarketWorld.bounds);
    const center = getWorldCenter(westMarketWorld.bounds);

    expect(layout.center).toEqual(center);
    expect(layout.board.width).toBe(568);
    expect(layout.board.depth).toBe(596);
    expect(layout.boardSegments).toEqual([
      { x: 194, z: 0, width: 568, depth: 596 }
    ]);
    expect(layout.walkPlane.width).toBe(556);
    expect(layout.walkPlane.depth).toBe(584);
  });

  it('creates visible high-detail surfaces for Zhuque Avenue', () => {
    const [zhuqueAvenue] = createAvenueSurfaceSpecs(westMarketWorld.avenues);

    expect(zhuqueAvenue).toMatchObject({ id: 'zhuque-avenue', x: 194, z: 0, width: 18, depth: 136 });
    expect(zhuqueAvenue.centerStripWidth).toBeGreaterThan(1);
    expect(zhuqueAvenue.drainageChannels).toHaveLength(2);
    expect(zhuqueAvenue.curbs).toHaveLength(2);
  });

  it('creates visible high-detail surfaces for the imperial axis', () => {
    const avenueSurfaces = createAvenueSurfaceSpecs(westMarketWorld.avenues);
    const imperialAxis = avenueSurfaces.find((avenue) => avenue.id === 'imperial-axis');
    const palaceAxis = avenueSurfaces.find((avenue) => avenue.id === 'palace-axis');

    expect(imperialAxis).toMatchObject({ id: 'imperial-axis', x: 194, z: 112, width: 24 });
    expect(imperialAxis?.centerStripWidth).toBeGreaterThan(2);
    expect(imperialAxis?.drainageChannels).toHaveLength(2);
    expect(imperialAxis?.curbs).toHaveLength(2);
    expect(palaceAxis).toMatchObject({ id: 'palace-axis', x: 194, z: 224, depth: 136 });
  });
});
