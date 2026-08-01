import type { BuildingBlock, Point2, WallSegment } from './world';

export interface CityWard {
  id: string;
  label: string;
  row: number;
  column: number;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  buildings: BuildingBlock[];
  trees: Point2[];
}

export interface ChanganCityModel {
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  roadXs: number[];
  roadZs: number[];
  wards: CityWard[];
  outerWalls: WallSegment[];
  gatehouses: BuildingBlock[];
}

const bounds = { minX: -84, maxX: 472, minZ: -292, maxZ: 292 };
const roadXs = [-66, -18, 30, 78, 126, 174, 194, 222, 270, 318, 366, 414, 454];
const roadZs = [-276, -220, -164, -108, -52, 4, 60, 116, 172, 228, 276];

export const changanCity: ChanganCityModel = {
  bounds,
  roadXs,
  roadZs,
  wards: createWards(),
  outerWalls: createOuterWalls(),
  gatehouses: createGatehouses()
};

function createWards(): CityWard[] {
  const wards: CityWard[] = [];
  for (let row = 0; row < roadZs.length - 1; row += 1) {
    for (let column = 0; column < roadXs.length - 1; column += 1) {
      if (isCentralImperialVoid(row, column)) {
        continue;
      }
      const minX = roadXs[column] + 3.2;
      const maxX = roadXs[column + 1] - 3.2;
      const minZ = roadZs[row] + 3.2;
      const maxZ = roadZs[row + 1] - 3.2;
      const id = `ward-${row + 1}-${column + 1}`;
      wards.push({
        id,
        label: `长安坊区 ${row + 1}-${column + 1}`,
        row,
        column,
        bounds: { minX, maxX, minZ, maxZ },
        buildings: createWardBuildings(minX, maxX, minZ, maxZ, row, column),
        trees: createWardTrees(minX, maxX, minZ, maxZ, row, column)
      });
    }
  }
  return wards;
}

function isCentralImperialVoid(row: number, column: number): boolean {
  return row >= 7 && column >= 4 && column <= 7;
}

function createWardBuildings(
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  row: number,
  column: number
): BuildingBlock[] {
  const buildings: BuildingBlock[] = [];
  const width = maxX - minX;
  const depth = maxZ - minZ;
  const tones: BuildingBlock['tone'][] = ['sand', 'clay', 'umber', 'dark'];
  const roofs: BuildingBlock['roof'][] = ['hip', 'flat', 'hip'];
  for (let zIndex = 0; zIndex < 2; zIndex += 1) {
    for (let xIndex = 0; xIndex < 3; xIndex += 1) {
      const seed = row * 31 + column * 17 + zIndex * 5 + xIndex;
      buildings.push({
        x: minX + width * (0.22 + xIndex * 0.28),
        z: minZ + depth * (0.32 + zIndex * 0.34),
        width: 7.6 + (seed % 3) * 1.2,
        depth: 5.2 + (seed % 2) * 1.1,
        height: 2.3 + (seed % 4) * 0.28,
        tone: tones[seed % tones.length],
        roof: roofs[seed % roofs.length],
        rotation: seed % 2 === 0 ? 0 : Math.PI
      });
    }
  }
  if (row === 0 && column < 2) {
    buildings.push({
      x: minX + width * 0.5,
      z: minZ + depth * 0.5,
      width: 6.8,
      depth: 5,
      height: 2.5,
      tone: column === 0 ? 'clay' : 'sand',
      roof: 'hip'
    });
  }
  return buildings;
}

function createWardTrees(
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  row: number,
  column: number
): Point2[] {
  return [
    { x: minX + 4 + (column % 3), z: minZ + 4 },
    { x: maxX - 4, z: minZ + 5 + (row % 2) },
    { x: minX + 5, z: maxZ - 4 },
    { x: maxX - 5 - (row % 3), z: maxZ - 5 }
  ];
}

function createOuterWalls(): WallSegment[] {
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerZ = (bounds.minZ + bounds.maxZ) / 2;
  return [
    { x: centerX, z: bounds.minZ, width: bounds.maxX - bounds.minX, depth: 2.4, height: 5.8 },
    { x: centerX, z: bounds.maxZ, width: bounds.maxX - bounds.minX, depth: 2.4, height: 5.8 },
    { x: bounds.minX, z: centerZ, width: 2.4, depth: bounds.maxZ - bounds.minZ, height: 5.8 },
    { x: bounds.maxX, z: centerZ, width: 2.4, depth: bounds.maxZ - bounds.minZ, height: 5.8 },
    { x: 194, z: bounds.minZ, width: 30, depth: 3, height: 7.2 },
    { x: 194, z: bounds.maxZ, width: 30, depth: 3, height: 7.2 },
    { x: bounds.minX, z: -36, width: 3, depth: 28, height: 7 },
    { x: bounds.maxX, z: -36, width: 3, depth: 28, height: 7 }
  ];
}

function createGatehouses(): BuildingBlock[] {
  return [
    { x: 194, z: bounds.minZ + 5, width: 26, depth: 8, height: 7.5, tone: 'dark', roof: 'tower' },
    { x: 194, z: bounds.maxZ - 5, width: 26, depth: 8, height: 7.5, tone: 'dark', roof: 'tower' },
    { x: bounds.minX + 5, z: -36, width: 8, depth: 22, height: 7.2, tone: 'dark', roof: 'tower', rotation: Math.PI / 2 },
    { x: bounds.maxX - 5, z: -36, width: 8, depth: 22, height: 7.2, tone: 'dark', roof: 'tower', rotation: Math.PI / 2 }
  ];
}
