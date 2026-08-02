import { questChapters, questEntityById, questNpcs, questTreasures } from './quests';
import { westMarketWorld } from './world';
import { distance2, findNearestNode } from '../navigation/pathfinding';

describe('quest content', () => {
  it('defines four connected chapters with resolvable objectives', () => {
    expect(questChapters).toHaveLength(4);
    expect(questChapters.map((chapter) => chapter.id)).toEqual([
      'market-passage',
      'ward-curfew',
      'zhuque-axis',
      'palace-ritual'
    ]);

    for (const chapter of questChapters) {
      expect(chapter.objectives.length).toBeGreaterThanOrEqual(2);
      for (const objective of chapter.objectives) {
        expect(questEntityById.has(objective.entityId)).toBe(true);
      }
    }
  });

  it('defines five historical NPCs and four collectible treasures', () => {
    expect(questNpcs).toHaveLength(5);
    expect(questTreasures).toHaveLength(4);

    for (const npc of questNpcs) {
      expect(npc.dialogue.length).toBeGreaterThanOrEqual(2);
      expect(npc.knowledge.confirmed.length).toBeGreaterThan(20);
      expect(npc.knowledge.interpretation.length).toBeGreaterThan(20);
      expect(npc.knowledge.uncertain.length).toBeGreaterThan(20);
    }
  });

  it('places the first NPC in the open west gate approach', () => {
    expect(questNpcs[0]).toMatchObject({
      id: 'npc-sogdian-merchant',
      x: -46,
      z: 0
    });
  });

  it('keeps every quest entity within interaction range of the road graph', () => {
    for (const entity of questEntityById.values()) {
      const nearest = findNearestNode(entity, westMarketWorld.roadNodes);
      expect(nearest).not.toBeNull();
      expect(distance2(entity, nearest!), entity.name).toBeLessThanOrEqual(entity.triggerRadius ** 2);
    }
  });
});
