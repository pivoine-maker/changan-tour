import { changanCity } from '../data/changanCity';
import { westMarketWorld } from '../data/world';
import { createMovementObstacles } from './movementObstacles';

describe('movement obstacles', () => {
  it('covers walls, ordinary buildings, and imperial halls', () => {
    const obstacles = createMovementObstacles(westMarketWorld, changanCity);

    expect(obstacles.length).toBeGreaterThan(700);
    expect(obstacles.some((obstacle) => obstacle.id === 'wall-0')).toBe(true);
    expect(obstacles.some((obstacle) => obstacle.id?.startsWith('ordinary-building-'))).toBe(true);
    expect(obstacles.some((obstacle) => obstacle.id === 'imperial-hall-taiji-hall')).toBe(true);
  });

  it('keeps imperial gate openings free for ordinary walking', () => {
    const obstacles = createMovementObstacles(westMarketWorld, changanCity);
    const blocksChengtianOpening = obstacles.some((obstacle) =>
      Math.abs(obstacle.x - 194) <= obstacle.width / 2 + 1 &&
      Math.abs(obstacle.z - 164) <= obstacle.depth / 2 + 1
    );

    expect(blocksChengtianOpening).toBe(false);
  });
});
