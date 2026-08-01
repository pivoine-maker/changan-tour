import { changanCity } from './changanCity';

describe('full Chang’an background model', () => {
  it('fills the outer city with 108 medium-detail wards', () => {
    expect(changanCity.wards).toHaveLength(108);
    expect(changanCity.wards.flatMap((ward) => ward.buildings).length).toBeGreaterThanOrEqual(650);

    for (const ward of changanCity.wards) {
      expect(ward.bounds.minX).toBeGreaterThanOrEqual(changanCity.bounds.minX);
      expect(ward.bounds.maxX).toBeLessThanOrEqual(changanCity.bounds.maxX);
      expect(ward.bounds.minZ).toBeGreaterThanOrEqual(changanCity.bounds.minZ);
      expect(ward.bounds.maxZ).toBeLessThanOrEqual(changanCity.bounds.maxZ);
    }
  });

  it('centers the full city on Zhuque Avenue and surrounds it with walls', () => {
    expect(changanCity.bounds).toEqual({ minX: -84, maxX: 472, minZ: -292, maxZ: 292 });
    expect((changanCity.bounds.minX + changanCity.bounds.maxX) / 2).toBe(194);
    expect(changanCity.outerWalls.length).toBeGreaterThanOrEqual(8);
    expect(changanCity.roadXs).toContain(194);
    expect(changanCity.roadZs[0]).toBeLessThanOrEqual(-270);
    expect(changanCity.roadZs.at(-1)).toBeGreaterThanOrEqual(270);
  });
});
