import { createAppUi, getTravelerRegionLabel } from './appUi';
import { questChapters, questNpcs } from '../data/quests';
import { createInitialQuestProgress } from '../quests/state';

describe('traveler region label', () => {
  it('names the expanded corridor and Zhuque Avenue', () => {
    expect(getTravelerRegionLabel({ x: 92, z: 10 })).toBe('东向街廊 · 北段');
    expect(getTravelerRegionLabel({ x: 194, z: 0 })).toBe('朱雀大街 · 中央');
  });

  it('names the imperial city axis and Taiji Palace interiors', () => {
    expect(getTravelerRegionLabel({ x: 194, z: 112 })).toBe('皇城中轴 · 北段');
    expect(getTravelerRegionLabel({ x: 194, z: 166 })).toBe('承天门 · 中央');
    expect(getTravelerRegionLabel({ x: 194, z: 214 })).toBe('太极宫前朝 · 中央');
    expect(getTravelerRegionLabel({ x: 194, z: 276 })).toBe('内廷 · 中央');
  });
});

describe('app UI controls', () => {
  it('renders zoom buttons and wires them to callbacks', () => {
    const root = document.createElement('div');
    const onZoomIn = vi.fn();
    const onZoomOut = vi.fn();

    createAppUi({
      root,
      onResetView: vi.fn(),
      onLocateTraveler: vi.fn(),
      onClearProgress: vi.fn(),
      onZoomIn,
      onZoomOut
    });

    expect(root.querySelector('.seal')).toBeNull();
    expect(root.querySelector('.brand-block')?.textContent).not.toContain('西市');
    root.querySelector<HTMLButtonElement>('#zoom-in')?.click();
    root.querySelector<HTMLButtonElement>('#zoom-out')?.click();

    expect(root.querySelector('#locate-traveler')?.textContent).toContain('找到旅人');
    expect(root.querySelector('#zoom-in')?.textContent).toBe('+');
    expect(root.querySelector('#zoom-out')?.textContent).toBe('−');
    expect(onZoomIn).toHaveBeenCalledTimes(1);
    expect(onZoomOut).toHaveBeenCalledTimes(1);
  });

  it('renders quest progress, clue bag, and NPC dialogue', () => {
    const root = document.createElement('div');
    const ui = createAppUi({
      root,
      onResetView: vi.fn(),
      onLocateTraveler: vi.fn(),
      onClearProgress: vi.fn(),
      onZoomIn: vi.fn(),
      onZoomOut: vi.fn()
    });

    ui.setQuestProgress({
      progress: {
        ...createInitialQuestProgress(),
        treasureIds: ['passage-document'],
        knowledgeIds: ['silk-road-trade']
      },
      currentChapter: questChapters[0],
      currentObjective: questChapters[0].objectives[1]
    });
    ui.showNpcDialogue(questNpcs[0], true);

    expect(root.querySelector('.quest-panel')?.textContent).toContain('入市寻牒');
    expect(root.querySelector('.quest-panel')?.textContent).toContain('取得盖印通关牒');
    expect(root.querySelector('.clue-bag')?.textContent).toContain('盖印通关牒');
    expect(root.querySelector('.npc-dialogue')?.textContent).toContain('阿罗罕');
    expect(root.querySelector('.knowledge-card')?.textContent).toContain('丝路商旅与西市');
  });
});
