export interface CameraRig {
  yaw: number;
  pitch: number;
  distance: number;
}

export interface TravelerCameraRig extends CameraRig {
  target: Vector3Like;
}

const DEFAULT_CAMERA: CameraRig = {
  yaw: 0,
  pitch: Math.PI / 2,
  distance: 760
};

export function clampCameraDistance(distance: number): number {
  return Math.min(900, Math.max(120, distance));
}

export function clampCameraPitch(_pitch: number): number {
  return Math.PI / 2;
}

export function getDefaultCameraRig(): CameraRig {
  return { ...DEFAULT_CAMERA };
}

export function getTravelerCameraRig(traveler: Vector3Like, _heading: number): TravelerCameraRig {
  return {
    target: {
      x: traveler.x,
      y: 0,
      z: traveler.z
    },
    yaw: 0,
    pitch: Math.PI / 2,
    distance: 220
  };
}

export function getNpcCameraRig(npc: Vector3Like): TravelerCameraRig {
  return {
    target: {
      x: npc.x,
      y: 0,
      z: npc.z
    },
    yaw: 0,
    pitch: Math.PI / 2,
    distance: 180
  };
}

export function getNextNpcIndex(currentIndex: number, total: number): number {
  if (total <= 0) {
    return -1;
  }
  return (currentIndex + 1) % total;
}

export interface FollowState {
  manuallyExploring: boolean;
  followTraveler: boolean;
}

export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export function shouldFollowTraveler(state: FollowState): boolean {
  return state.followTraveler && !state.manuallyExploring;
}

export function updateFollowTarget(current: Vector3Like, traveler: Vector3Like, blend: number): Vector3Like {
  return {
    x: current.x + (traveler.x - current.x) * blend,
    y: current.y + (traveler.y - current.y) * blend,
    z: current.z + (traveler.z - current.z) * blend
  };
}

export function panCameraTarget(
  current: Vector3Like,
  deltaX: number,
  deltaY: number,
  yaw: number,
  distance: number
): Vector3Like {
  const scale = Math.max(0.08, distance / 500);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);
  const forwardX = Math.sin(yaw);
  const forwardZ = Math.cos(yaw);

  return {
    x: current.x - rightX * deltaX * scale + forwardX * deltaY * scale,
    y: current.y,
    z: current.z - rightZ * deltaX * scale + forwardZ * deltaY * scale
  };
}

export function panTopDownMapTarget(current: Vector3Like, deltaX: number, deltaY: number, distance: number): Vector3Like {
  const scale = Math.max(0.45, distance / 500);
  return {
    x: current.x - deltaX * scale,
    y: current.y,
    z: current.z - deltaY * scale
  };
}
