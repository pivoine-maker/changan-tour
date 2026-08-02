import './styles.css';
import { discoveryById, type DiscoveryId } from './data/discoveries';
import { questEntityById, treasureById, type QuestEntityId } from './data/quests';
import { createDiscoveryState } from './discoveries/state';
import { createQuestState } from './quests/state';
import { WestMarketScene } from './scene/WestMarketScene';
import { createAppUi } from './ui/appUi';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app mount point');
}

const discoveryState = createDiscoveryState(window.localStorage);
const questState = createQuestState(window.localStorage);
let scene: WestMarketScene | undefined;

function syncQuestUi(): void {
  const currentObjective = questState.getCurrentObjective();
  ui.setQuestProgress({
    progress: questState.getProgress(),
    currentChapter: questState.getCurrentChapter(),
    currentObjective
  });
  scene?.setActiveQuestEntity(currentObjective?.entityId ?? null);
}

const ui = createAppUi({
  root: app,
  onResetView: () => scene?.resetView(),
  onLocateTraveler: () => scene?.locateTraveler(),
  onLocateNpc: () => {
    const npc = scene?.locateNextNpc();
    if (npc) {
      ui.showQuestToast(npc.name, npc.role);
    }
  },
  onTogglePlaceLabels: (visible: boolean) => scene?.setPlaceLabelsVisible(visible),
  onZoomIn: () => scene?.zoomIn(),
  onZoomOut: () => scene?.zoomOut(),
  onClearProgress: () => {
    discoveryState.reset();
    questState.reset();
    scene?.setDiscovered([]);
    syncQuestUi();
  }
});

const sceneContainer = app.querySelector<HTMLElement>('#scene-container');
if (!sceneContainer) {
  throw new Error('Missing scene container');
}

scene = new WestMarketScene({
  container: sceneContainer,
  onDiscovery: (id: DiscoveryId) => {
    const isNew = discoveryState.discover(id);
    const discoveredIds = discoveryState.getDiscoveredIds();
    const discovery = discoveryById.get(id);
    ui.setDiscovered(discoveredIds);
    ui.openDiscovery(id);
    scene?.setDiscovered(discoveredIds);
    if (discovery) {
      ui.showDiscoveryToast(discovery, isNew);
    }
  },
  onQuestInteraction: (id: QuestEntityId) => {
    const entity = questEntityById.get(id);
    if (!entity) {
      return;
    }

    const knownBefore = entity.kind === 'npc' && questState.getProgress().knowledgeIds.includes(entity.knowledge.id);
    const result = questState.interact(id);
    if (entity.kind === 'npc' && (result.accepted || knownBefore)) {
      ui.showNpcDialogue(entity, result.accepted && !knownBefore);
    } else if (entity.kind === 'npc' && !result.accepted) {
      ui.showQuestToast(entity.name, '先完成当前任务，再来与他交谈');
    }
    if (!result.accepted) {
      return;
    }

    syncQuestUi();
    if (result.collectedTreasureId) {
      const treasure = treasureById.get(result.collectedTreasureId);
      ui.showQuestToast(treasure?.name ?? '获得历史线索', result.gameCompleted ? '长安寻宝完成' : '线索已收入背包');
    } else if (result.chapterCompletedId) {
      ui.showQuestToast('新章节已解锁', '继续沿任务提示探索长安');
    }
  },
  onMove: ui.setTravelerPosition
});

const initialDiscoveredIds = discoveryState.getDiscoveredIds();
ui.setDiscovered(initialDiscoveredIds);
scene.setDiscovered(initialDiscoveredIds);
syncQuestUi();
