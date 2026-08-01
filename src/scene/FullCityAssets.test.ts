import * as THREE from 'three';
import { changanCity } from '../data/changanCity';
import { createFullCitySet } from './FullCityAssets';
import { createHistoricalMaterialLibrary } from './HistoricalAssets';

describe('full city background assets', () => {
  it('renders wards with instancing instead of hundreds of standalone buildings', () => {
    const asset = createFullCitySet(createHistoricalMaterialLibrary(), changanCity);
    const instances: THREE.InstancedMesh[] = [];
    const names: string[] = [];

    asset.traverse((child) => {
      names.push(child.name);
      if (child instanceof THREE.InstancedMesh) {
        instances.push(child);
      }
    });

    expect(names).toContain('full-changan-city');
    expect(names).toContain('outer-city-wall');
    expect(instances.length).toBeGreaterThanOrEqual(5);
    expect(instances.reduce((total, mesh) => total + mesh.count, 0)).toBeGreaterThanOrEqual(1500);
  });
});
