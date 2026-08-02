import type { RoadEdge, RoadNode } from '../data/world';
import { clampCameraDistance } from './cameraControls';

const MOVEMENT_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);
const WALK_SPEED = 10;
const TURN_SPEED = 1.9;

export interface KeyboardMoveState {
  setKey: (code: string, pressed: boolean) => boolean;
  isPressed: (code: string) => boolean;
  clear: () => void;
}

export interface MoveIntent {
  forward: -1 | 0 | 1;
  turn: -1 | 0 | 1;
  active: boolean;
}

export interface TravelerPose {
  x: number;
  z: number;
  heading: number;
}

export function createKeyboardMoveState(): KeyboardMoveState {
  const pressedCodes = new Set<string>();
  return {
    setKey(code, pressed) {
      if (!MOVEMENT_CODES.has(code)) {
        return false;
      }
      if (pressed) {
        pressedCodes.add(code);
      } else {
        pressedCodes.delete(code);
      }
      return true;
    },
    isPressed: (code) => pressedCodes.has(code),
    clear: () => pressedCodes.clear()
  };
}

export function getKeyboardMoveIntent(state: KeyboardMoveState): MoveIntent {
  const forward = Number(state.isPressed('KeyW')) - Number(state.isPressed('KeyS'));
  const turn = Number(state.isPressed('KeyD')) - Number(state.isPressed('KeyA'));
  return {
    forward: Math.sign(forward) as MoveIntent['forward'],
    turn: Math.sign(turn) as MoveIntent['turn'],
    active: forward !== 0 || turn !== 0
  };
}

export function moveWithRoadSnap(
  pose: TravelerPose,
  intent: MoveIntent,
  delta: number,
  nodes: RoadNode[],
  edges: RoadEdge[] = []
): TravelerPose {
  const heading = normalizeAngle(pose.heading + intent.turn * TURN_SPEED * delta);
  if (intent.forward === 0) {
    return { ...pose, heading };
  }

  const distance = intent.forward * WALK_SPEED * delta;
  const desired = {
    x: pose.x + Math.sin(heading) * distance,
    z: pose.z + Math.cos(heading) * distance
  };
  const snapped = snapToRoad(desired, nodes, edges);
  return { ...snapped, heading };
}

export function zoomCameraDistance(distance: number, direction: 'in' | 'out'): number {
  return clampCameraDistance(distance + (direction === 'in' ? -40 : 40));
}

function snapToRoad(
  point: { x: number; z: number },
  nodes: RoadNode[],
  edges: RoadEdge[]
): { x: number; z: number } {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  let nearestPoint = point;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const edge of edges) {
    const from = nodeById.get(edge.from);
    const to = nodeById.get(edge.to);
    if (!from || !to) {
      continue;
    }
    const candidate = projectPointToSegment(point, from, to);
    const candidateDistance = squaredDistance(point, candidate);
    if (candidateDistance < nearestDistance) {
      nearestPoint = candidate;
      nearestDistance = candidateDistance;
    }
  }

  if (nearestDistance < Number.POSITIVE_INFINITY) {
    return nearestPoint;
  }

  let nearestNode: RoadNode | undefined;
  for (const node of nodes) {
    const candidateDistance = squaredDistance(point, node);
    if (candidateDistance < nearestDistance) {
      nearestNode = node;
      nearestDistance = candidateDistance;
    }
  }

  if (!nearestNode) {
    return point;
  }

  const correction = Math.min(0.35, Math.sqrt(nearestDistance) / 40);
  return {
    x: point.x + (nearestNode.x - point.x) * correction,
    z: point.z + (nearestNode.z - point.z) * correction
  };
}

function projectPointToSegment(
  point: { x: number; z: number },
  from: { x: number; z: number },
  to: { x: number; z: number }
): { x: number; z: number } {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const lengthSquared = dx * dx + dz * dz;
  if (lengthSquared === 0) {
    return { x: from.x, z: from.z };
  }
  const projection = ((point.x - from.x) * dx + (point.z - from.z) * dz) / lengthSquared;
  const t = Math.max(0, Math.min(1, projection));
  return { x: from.x + dx * t, z: from.z + dz * t };
}

function squaredDistance(a: { x: number; z: number }, b: { x: number; z: number }): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
}

function normalizeAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
