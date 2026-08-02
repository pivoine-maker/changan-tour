import type { ChanganCityModel } from '../data/changanCity';
import type { BuildingBlock, WallSegment, WorldModel } from '../data/world';
import type { MovementObstacle } from './inputControls';

const ORDINARY_WARD_WALL_HEIGHT = 1.15;
const ORDINARY_WARD_WALL_DEPTH = 0.72;
const PASSABLE_GATE_OPENING_RATIO = 0.38;

export function createMovementObstacles(world: WorldModel, city: ChanganCityModel): MovementObstacle[] {
  return [
    ...world.walls.map(toWallObstacle),
    ...world.buildings.map((building, index) => toBuildingObstacle(building, `market-building-${index}`)),
    ...createOrdinaryWardWallObstacles(city),
    ...city.wards.flatMap((ward) => ward.buildings.map((building, index) => toBuildingObstacle(building, `ordinary-building-${ward.id}-${index}`))),
    ...city.gatehouses.map((building, index) => toBuildingObstacle(building, `city-gatehouse-${index}`)),
    ...world.imperialPrecincts.flatMap((precinct) => [
      ...precinct.halls.flatMap((hall) => hall.role === 'gate' ? createPassableGateObstacles(hall) : [toBuildingObstacle(hall, `imperial-hall-${hall.id}`)]),
      ...precinct.annexes.map((hall) => toBuildingObstacle(hall, `imperial-hall-${hall.id}`))
    ])
  ];
}

function toWallObstacle(wall: WallSegment, index: number): MovementObstacle {
  return {
    id: `wall-${index}`,
    x: wall.x,
    z: wall.z,
    width: wall.width,
    depth: wall.depth
  };
}

function toBuildingObstacle(building: BuildingBlock, id: string): MovementObstacle {
  return {
    id,
    x: building.x,
    z: building.z,
    width: building.width,
    depth: building.depth,
    rotation: building.rotation
  };
}

function createOrdinaryWardWallObstacles(city: ChanganCityModel): MovementObstacle[] {
  return city.wards.flatMap((ward) => {
    const centerX = (ward.bounds.minX + ward.bounds.maxX) / 2;
    const centerZ = (ward.bounds.minZ + ward.bounds.maxZ) / 2;
    const width = ward.bounds.maxX - ward.bounds.minX;
    const depth = ward.bounds.maxZ - ward.bounds.minZ;
    return [
      { id: `ordinary-wall-${ward.id}-north`, x: centerX, z: ward.bounds.minZ, width, depth: ORDINARY_WARD_WALL_DEPTH },
      { id: `ordinary-wall-${ward.id}-south`, x: centerX, z: ward.bounds.maxZ, width, depth: ORDINARY_WARD_WALL_DEPTH },
      { id: `ordinary-wall-${ward.id}-west`, x: ward.bounds.minX, z: centerZ, width: ORDINARY_WARD_WALL_DEPTH, depth },
      { id: `ordinary-wall-${ward.id}-east`, x: ward.bounds.maxX, z: centerZ, width: ORDINARY_WARD_WALL_DEPTH, depth }
    ].map((obstacle) => ({ ...obstacle, height: ORDINARY_WARD_WALL_HEIGHT }));
  });
}

function createPassableGateObstacles(gate: BuildingBlock & { id: string }): MovementObstacle[] {
  const openingWidth = Math.min(14, gate.width * PASSABLE_GATE_OPENING_RATIO);
  const wingWidth = Math.max(0, (gate.width - openingWidth) / 2);
  if (wingWidth <= 0) {
    return [];
  }

  return [-1, 1].map((side) => ({
    id: `imperial-hall-${gate.id}-wing-${side < 0 ? 'west' : 'east'}`,
    x: gate.x + side * (openingWidth / 2 + wingWidth / 2),
    z: gate.z,
    width: wingWidth,
    depth: gate.depth,
    rotation: gate.rotation
  }));
}
