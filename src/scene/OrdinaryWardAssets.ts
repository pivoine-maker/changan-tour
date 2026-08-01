import * as THREE from 'three';
import type { ChanganCityModel, CityWard } from '../data/changanCity';
import type { BuildingBlock } from '../data/world';
import type { HistoricalMaterialLibrary } from './HistoricalAssets';

interface InstanceTransform {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  rotationX?: number;
  rotationY?: number;
  rotationZ?: number;
}

interface WardContext {
  ward: CityWard;
  index: number;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
}

interface OrdinaryWardLayout {
  lanes: InstanceTransform[];
  courtyardPaving: InstanceTransform[];
  foundations: InstanceTransform[];
  roofSlopes: InstanceTransform[];
  roofRidges: InstanceTransform[];
  eaves: InstanceTransform[];
  timberColumns: InstanceTransform[];
  timberLintels: InstanceTransform[];
  doorPanels: InstanceTransform[];
  windowPanels: InstanceTransform[];
  thresholds: InstanceTransform[];
  wellRings: InstanceTransform[];
  wellPosts: InstanceTransform[];
  wellRoofs: InstanceTransform[];
  stallCounters: InstanceTransform[];
  stallPosts: InstanceTransform[];
  stallAwnings: InstanceTransform[];
  cartBodies: InstanceTransform[];
  cartWheels: InstanceTransform[];
  cartShafts: InstanceTransform[];
  residentBodies: InstanceTransform[];
  residentHeads: InstanceTransform[];
  cargoStacks: InstanceTransform[];
  potteryJars: InstanceTransform[];
  bannerPoles: InstanceTransform[];
  banners: InstanceTransform[];
  shrubs: InstanceTransform[];
  drainStones: InstanceTransform[];
  hitchingPosts: InstanceTransform[];
}

const WEST_MARKET_CORE = { minX: -42, maxX: 42, minZ: -34, maxZ: 34 };

export function isOrdinaryWardDetailTarget(ward: CityWard): boolean {
  return ward.bounds.maxX < WEST_MARKET_CORE.minX
    || ward.bounds.minX > WEST_MARKET_CORE.maxX
    || ward.bounds.maxZ < WEST_MARKET_CORE.minZ
    || ward.bounds.minZ > WEST_MARKET_CORE.maxZ;
}

export function createOrdinaryWardDetails(
  materials: HistoricalMaterialLibrary,
  city: ChanganCityModel
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'full-city-ordinary-ward-details';
  const wards = city.wards.filter(isOrdinaryWardDetailTarget);
  const layout = createLayout(wards, city.gatehouses);

  root.add(createBoxLayer('ordinary-ward-inner-lanes', layout.lanes, materials.packedEarth, false, true));
  root.add(createBoxLayer('ordinary-ward-courtyard-paving', layout.courtyardPaving, materials.stone, false, true));
  root.add(createBoxLayer('ordinary-ward-foundations', layout.foundations, materials.stone, false, true));
  root.add(createBoxLayer('ordinary-ward-roof-slopes', layout.roofSlopes, materials.roofTile, true, true));
  root.add(createCylinderLayer('ordinary-ward-roof-ridges', layout.roofRidges, materials.roofRidge, true));
  root.add(createCylinderLayer('ordinary-ward-eaves', layout.eaves, materials.roofRidge, true));
  root.add(createCylinderLayer('ordinary-ward-timber-columns', layout.timberColumns, materials.woodDark, false));
  root.add(createBoxLayer('ordinary-ward-timber-lintels', layout.timberLintels, materials.woodDark));
  root.add(createBoxLayer('ordinary-ward-door-panels', layout.doorPanels, materials.woodDark));
  root.add(createBoxLayer('ordinary-ward-window-panels', layout.windowPanels, materials.charcoal));
  root.add(createBoxLayer('ordinary-ward-thresholds', layout.thresholds, materials.stone));
  root.add(createTorusLayer('ordinary-ward-well-rings', layout.wellRings, materials.stone));
  root.add(createCylinderLayer('ordinary-ward-well-posts', layout.wellPosts, materials.woodDark));
  root.add(createConeLayer('ordinary-ward-well-roofs', layout.wellRoofs, materials.roofTile, true));
  root.add(createBoxLayer('ordinary-ward-stall-counters', layout.stallCounters, materials.wood));
  root.add(createCylinderLayer('ordinary-ward-stall-posts', layout.stallPosts, materials.woodDark));
  root.add(createBoxLayer('ordinary-ward-stall-awnings', layout.stallAwnings, materials.fabricOchre));
  root.add(createBoxLayer('ordinary-ward-cart-bodies', layout.cartBodies, materials.wood));
  root.add(createCylinderLayer('ordinary-ward-cart-wheels', layout.cartWheels, materials.woodDark));
  root.add(createCylinderLayer('ordinary-ward-cart-shafts', layout.cartShafts, materials.woodDark));
  root.add(createConeLayer('ordinary-ward-resident-bodies', layout.residentBodies, materials.fabricIndigo));
  root.add(createSphereLayer('ordinary-ward-resident-heads', layout.residentHeads, materials.skin));
  root.add(createBoxLayer('ordinary-ward-cargo-stacks', layout.cargoStacks, materials.wood));
  root.add(createSphereLayer('ordinary-ward-pottery-jars', layout.potteryJars, materials.pottery));
  root.add(createCylinderLayer('ordinary-ward-banner-poles', layout.bannerPoles, materials.woodDark));
  root.add(createBoxLayer('ordinary-ward-banners', layout.banners, materials.fabricRed));
  root.add(createIcosahedronLayer('ordinary-ward-shrub-clusters', layout.shrubs, materials.foliageLight));
  root.add(createBoxLayer('ordinary-ward-drain-stones', layout.drainStones, materials.stone));
  root.add(createCylinderLayer('ordinary-ward-hitching-posts', layout.hitchingPosts, materials.stone));

  return root;
}

function createLayout(wards: CityWard[], gatehouses: BuildingBlock[]): OrdinaryWardLayout {
  const layout = emptyLayout();
  const ordinaryBuildings = wards.flatMap((ward) => ward.buildings);

  wards.forEach((ward, index) => addWardLayout(layout, createWardContext(ward, index)));
  [...ordinaryBuildings, ...gatehouses].forEach((building, index) => addBuildingLayout(layout, building, index));

  return layout;
}

function emptyLayout(): OrdinaryWardLayout {
  return {
    lanes: [],
    courtyardPaving: [],
    foundations: [],
    roofSlopes: [],
    roofRidges: [],
    eaves: [],
    timberColumns: [],
    timberLintels: [],
    doorPanels: [],
    windowPanels: [],
    thresholds: [],
    wellRings: [],
    wellPosts: [],
    wellRoofs: [],
    stallCounters: [],
    stallPosts: [],
    stallAwnings: [],
    cartBodies: [],
    cartWheels: [],
    cartShafts: [],
    residentBodies: [],
    residentHeads: [],
    cargoStacks: [],
    potteryJars: [],
    bannerPoles: [],
    banners: [],
    shrubs: [],
    drainStones: [],
    hitchingPosts: []
  };
}

function createWardContext(ward: CityWard, index: number): WardContext {
  return {
    ward,
    index,
    centerX: (ward.bounds.minX + ward.bounds.maxX) / 2,
    centerZ: (ward.bounds.minZ + ward.bounds.maxZ) / 2,
    width: ward.bounds.maxX - ward.bounds.minX,
    depth: ward.bounds.maxZ - ward.bounds.minZ
  };
}

function addWardLayout(layout: OrdinaryWardLayout, context: WardContext): void {
  const { ward, index, centerX, centerZ, width, depth } = context;
  const laneHeight = 0.08;
  layout.lanes.push(
    box(centerX, 0.27, centerZ, width - 5, laneHeight, 1.45),
    box(ward.bounds.minX + width * 0.36, 0.275, centerZ, 1.25, laneHeight, depth - 5),
    box(ward.bounds.minX + width * 0.64, 0.275, centerZ, 1.25, laneHeight, depth - 5)
  );

  const wellX = ward.bounds.minX + 4.4 + (index % 3) * 0.65;
  const wellZ = centerZ + ((index % 2) * 2 - 1) * 2.4;
  layout.wellRings.push(transform(wellX, 0.48, wellZ, 0.78, 0.78, 0.28, Math.PI / 2));
  layout.wellPosts.push(
    cylinder(wellX - 0.78, 1.35, wellZ, 0.12, 1.9),
    cylinder(wellX + 0.78, 1.35, wellZ, 0.12, 1.9),
    cylinder(wellX, 2.18, wellZ, 0.1, 1.85, Math.PI / 2, 0, Math.PI / 2)
  );
  layout.wellRoofs.push(transform(wellX, 2.35, wellZ, 1.25, 0.72, 1.25, 0, Math.PI / 4));

  const stallX = ward.bounds.maxX - 5.2;
  const stallZ = centerZ + (index % 3 - 1) * 2.1;
  if (index % 2 === 0) {
    layout.stallCounters.push(box(stallX, 0.76, stallZ, 3.2, 0.55, 1.15, index % 4 < 2 ? 0 : Math.PI / 2));
    for (const [offsetX, offsetZ] of [[-1.35, -0.46], [1.35, -0.46], [-1.35, 0.46], [1.35, 0.46]]) {
      const rotated = rotateOffset(offsetX, offsetZ, index % 4 < 2 ? 0 : Math.PI / 2);
      layout.stallPosts.push(cylinder(stallX + rotated.x, 1.62, stallZ + rotated.z, 0.075, 2.5));
    }
    layout.stallAwnings.push(box(stallX, 2.72, stallZ, 3.75, 0.16, 2.15, index % 4 < 2 ? 0 : Math.PI / 2, -0.08));
  }

  if (index % 4 === 1) {
    const cartRotation = index % 8 < 4 ? 0 : Math.PI / 2;
    const cartX = centerX + (index % 3 - 1) * 2.8;
    const cartZ = centerZ + 3.4;
    layout.cartBodies.push(box(cartX, 0.82, cartZ, 2.8, 0.7, 1.55, cartRotation));
    for (const localX of [-1.1, 1.1]) {
      for (const localZ of [-0.84, 0.84]) {
        const offset = rotateOffset(localX, localZ, cartRotation);
        layout.cartWheels.push(cylinder(cartX + offset.x, 0.64, cartZ + offset.z, 0.55, 0.18, cartRotation, 0, Math.PI / 2));
      }
    }
    for (const localX of [-0.48, 0.48]) {
      const offset = rotateOffset(localX, 2.35, cartRotation);
      layout.cartShafts.push(cylinder(cartX + offset.x, 0.54, cartZ + offset.z, 0.07, 3.2, cartRotation, Math.PI / 2));
    }
  }

  addResidents(layout, context);
  addStreetProps(layout, context);
  addVegetation(layout, context);
}

function addResidents(layout: OrdinaryWardLayout, context: WardContext): void {
  const { index, centerX, centerZ, width } = context;
  const positions = [
    { x: centerX - width * 0.12, z: centerZ - 1.8 },
    { x: centerX + width * 0.11, z: centerZ + 1.5 },
    { x: centerX + (index % 3 - 1) * 2.2, z: centerZ - 4.1 }
  ];
  positions.forEach((position, personIndex) => {
    const height = 1.32 + ((index + personIndex) % 3) * 0.08;
    layout.residentBodies.push(transform(position.x, 0.46 + height / 2, position.z, 0.42, height, 0.42, 0, (index + personIndex) * 0.83));
    layout.residentHeads.push(transform(position.x, height + 0.67, position.z, 0.28, 0.33, 0.28));
  });
}

function addStreetProps(layout: OrdinaryWardLayout, context: WardContext): void {
  const { ward, index, centerX, centerZ } = context;
  const cargoX = ward.bounds.maxX - 4.2;
  const cargoZ = centerZ - 3.6;
  layout.cargoStacks.push(
    box(cargoX, 0.48, cargoZ, 0.95, 0.72, 0.9, index * 0.37),
    box(cargoX + 0.7, 0.36, cargoZ + 0.55, 0.72, 0.5, 0.7, -index * 0.22)
  );
  layout.potteryJars.push(
    transform(ward.bounds.minX + 7.1, 0.6, ward.bounds.maxZ - 4.2, 0.45, 0.72, 0.45),
    transform(ward.bounds.minX + 7.9, 0.48, ward.bounds.maxZ - 4.6, 0.34, 0.56, 0.34)
  );

  if (index % 3 === 0) {
    const bannerX = centerX + (index % 2 === 0 ? -2.2 : 2.2);
    const bannerZ = ward.bounds.minZ + 1.7;
    layout.bannerPoles.push(cylinder(bannerX, 2.0, bannerZ, 0.075, 3.5));
    layout.banners.push(box(bannerX + 0.48, 2.75, bannerZ, 0.85, 1.05, 0.08, 0, index % 2 === 0 ? 0.08 : -0.08));
  }

  for (const offset of [-7.2, -2.4, 2.4, 7.2]) {
    layout.drainStones.push(box(centerX + offset, 0.34, centerZ + 1.05, 1.1, 0.14, 0.48, index % 2 === 0 ? 0 : Math.PI));
  }
  layout.hitchingPosts.push(
    cylinder(centerX - 5.4, 0.72, centerZ - 1.9, 0.16, 1.05),
    cylinder(centerX + 5.4, 0.72, centerZ + 1.9, 0.16, 1.05)
  );
}

function addVegetation(layout: OrdinaryWardLayout, context: WardContext): void {
  const { ward, index } = context;
  const positions = [
    [ward.bounds.minX + 2.4, ward.bounds.minZ + 2.8],
    [ward.bounds.maxX - 2.6, ward.bounds.minZ + 2.5],
    [ward.bounds.minX + 2.8, ward.bounds.maxZ - 2.7],
    [ward.bounds.maxX - 2.4, ward.bounds.maxZ - 2.9],
    [ward.bounds.minX + 5.8 + (index % 3), ward.bounds.maxZ - 2.5],
    [ward.bounds.maxX - 6.2, ward.bounds.minZ + 2.7 + (index % 2)]
  ];
  positions.forEach(([x, z], positionIndex) => {
    const size = 0.48 + ((index + positionIndex) % 3) * 0.14;
    layout.shrubs.push(transform(x, 0.45 + size * 0.18, z, size, size * 0.72, size));
  });
}

function addBuildingLayout(layout: OrdinaryWardLayout, building: BuildingBlock, index: number): void {
  const rotationY = building.rotation ?? 0;
  const roofDepth = building.depth + 1.55;
  const roofWidth = building.width + 1.8;
  const halfRoofDepth = roofDepth / 2;
  const roofRise = building.roof === 'flat' ? 0.72 : Math.max(1.15, building.depth * 0.24);
  const slopeLength = Math.sqrt(halfRoofDepth * halfRoofDepth + roofRise * roofRise);
  const slopeAngle = Math.atan2(roofRise, halfRoofDepth);
  const eaveY = building.height + 0.58;

  layout.foundations.push(box(building.x, 0.38, building.z, building.width + 0.72, 0.34, building.depth + 0.72, rotationY));
  for (const side of [-1, 1]) {
    const roofCenter = buildingOffset(building, 0, side * halfRoofDepth * 0.5);
    layout.roofSlopes.push(transform(
      roofCenter.x,
      eaveY + roofRise / 2,
      roofCenter.z,
      roofWidth,
      0.18,
      slopeLength,
      side * slopeAngle,
      rotationY
    ));
    const eaveCenter = buildingOffset(building, 0, side * halfRoofDepth);
    layout.eaves.push(cylinder(eaveCenter.x, eaveY + 0.03, eaveCenter.z, 0.11, roofWidth, rotationY, 0, Math.PI / 2));
  }
  layout.roofRidges.push(cylinder(building.x, eaveY + roofRise + 0.09, building.z, 0.14, roofWidth + 0.35, rotationY, 0, Math.PI / 2));

  const facadeZ = building.depth / 2 + 0.07;
  const columnHeight = Math.max(1.85, building.height * 0.78);
  for (const ratio of [-0.4, -0.14, 0.14, 0.4]) {
    const columnPosition = buildingOffset(building, building.width * ratio, facadeZ);
    layout.timberColumns.push(cylinder(columnPosition.x, 0.38 + columnHeight / 2, columnPosition.z, 0.09, columnHeight, rotationY));
  }
  const lintelPosition = buildingOffset(building, 0, facadeZ + 0.02);
  layout.timberLintels.push(box(lintelPosition.x, building.height - 0.36, lintelPosition.z, building.width * 0.88, 0.16, 0.18, rotationY));
  layout.doorPanels.push(box(lintelPosition.x, 1.25, lintelPosition.z + Math.cos(rotationY) * 0.03, Math.min(1.35, building.width * 0.2), 1.82, 0.16, rotationY));
  for (const ratio of [-0.27, 0.27]) {
    const windowPosition = buildingOffset(building, building.width * ratio, facadeZ + 0.025);
    layout.windowPanels.push(box(windowPosition.x, 1.38, windowPosition.z, Math.min(1.5, building.width * 0.18), 0.88, 0.13, rotationY));
  }

  const thresholdPosition = buildingOffset(building, 0, building.depth / 2 + 0.62);
  layout.thresholds.push(box(thresholdPosition.x, 0.42, thresholdPosition.z, Math.min(2.3, building.width * 0.34), 0.18, 0.78, rotationY));
  const courtyardPosition = buildingOffset(building, 0, building.depth / 2 + 1.7);
  layout.courtyardPaving.push(box(courtyardPosition.x, 0.28, courtyardPosition.z, building.width + 1.5, 0.08, 2.6, rotationY));

  if (index % 3 === 0) {
    for (const side of [-1, 1]) {
      const ridgeEnd = buildingOffset(building, side * (roofWidth / 2 + 0.18), 0);
      layout.potteryJars.push(transform(ridgeEnd.x, eaveY + roofRise + 0.2, ridgeEnd.z, 0.17, 0.34, 0.17));
    }
  }
}

function createBoxLayer(
  name: string,
  transforms: InstanceTransform[],
  material: THREE.Material,
  castShadow = false,
  receiveShadow = false
): THREE.InstancedMesh {
  return createInstanceLayer(name, new THREE.BoxGeometry(1, 1, 1), transforms, material, castShadow, receiveShadow);
}

function createCylinderLayer(
  name: string,
  transforms: InstanceTransform[],
  material: THREE.Material,
  castShadow = false
): THREE.InstancedMesh {
  return createInstanceLayer(name, new THREE.CylinderGeometry(1, 1, 1, 8), transforms, material, castShadow);
}

function createSphereLayer(name: string, transforms: InstanceTransform[], material: THREE.Material): THREE.InstancedMesh {
  return createInstanceLayer(name, new THREE.SphereGeometry(1, 8, 6), transforms, material);
}

function createConeLayer(
  name: string,
  transforms: InstanceTransform[],
  material: THREE.Material,
  castShadow = false
): THREE.InstancedMesh {
  return createInstanceLayer(name, new THREE.ConeGeometry(1, 1, 8), transforms, material, castShadow);
}

function createTorusLayer(name: string, transforms: InstanceTransform[], material: THREE.Material): THREE.InstancedMesh {
  return createInstanceLayer(name, new THREE.TorusGeometry(1, 0.18, 6, 12), transforms, material);
}

function createIcosahedronLayer(name: string, transforms: InstanceTransform[], material: THREE.Material): THREE.InstancedMesh {
  return createInstanceLayer(name, new THREE.IcosahedronGeometry(1, 0), transforms, material);
}

function createInstanceLayer(
  name: string,
  geometry: THREE.BufferGeometry,
  transforms: InstanceTransform[],
  material: THREE.Material,
  castShadow = false,
  receiveShadow = false
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  mesh.name = name;
  transforms.forEach((item, index) => setTransformInstance(mesh, index, item));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

function setTransformInstance(mesh: THREE.InstancedMesh, index: number, item: InstanceTransform): void {
  const translation = new THREE.Matrix4().makeTranslation(item.x, item.y, item.z);
  const rotationY = new THREE.Matrix4().makeRotationY(item.rotationY ?? 0);
  const rotationX = new THREE.Matrix4().makeRotationX(item.rotationX ?? 0);
  const rotationZ = new THREE.Matrix4().makeRotationZ(item.rotationZ ?? 0);
  const scale = new THREE.Matrix4().makeScale(item.width, item.height, item.depth);
  mesh.setMatrixAt(index, translation.multiply(rotationY).multiply(rotationX).multiply(rotationZ).multiply(scale));
}

function box(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  rotationY = 0,
  rotationX = 0
): InstanceTransform {
  return transform(x, y, z, width, height, depth, rotationX, rotationY);
}

function cylinder(
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  rotationY = 0,
  rotationX = 0,
  rotationZ = 0
): InstanceTransform {
  return { x, y, z, width: radius, height, depth: radius, rotationX, rotationY, rotationZ };
}

function transform(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  rotationX = 0,
  rotationY = 0,
  rotationZ = 0
): InstanceTransform {
  return { x, y, z, width, height, depth, rotationX, rotationY, rotationZ };
}

function buildingOffset(building: BuildingBlock, localX: number, localZ: number): { x: number; z: number } {
  const rotated = rotateOffset(localX, localZ, building.rotation ?? 0);
  return { x: building.x + rotated.x, z: building.z + rotated.z };
}

function rotateOffset(localX: number, localZ: number, rotationY: number): { x: number; z: number } {
  return {
    x: localX * Math.cos(rotationY) + localZ * Math.sin(rotationY),
    z: -localX * Math.sin(rotationY) + localZ * Math.cos(rotationY)
  };
}
