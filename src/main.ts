import './styles.css';
import { discoveryById, type DiscoveryId } from './data/discoveries';
import { createDiscoveryState } from './discoveries/state';
import { WestMarketScene } from './scene/WestMarketScene';
import { createAppUi } from './ui/appUi';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app mount point');
}

const discoveryState = createDiscoveryState(window.localStorage);
let scene: WestMarketScene | undefined;

const ui = createAppUi({
  root: app,
  onResetView: () => scene?.resetView(),
  onLocateTraveler: () => scene?.locateTraveler(),
  onZoomIn: () => scene?.zoomIn(),
  onZoomOut: () => scene?.zoomOut(),
  onClearProgress: () => {
    discoveryState.reset();
    scene?.setDiscovered([]);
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
  onMove: ui.setTravelerPosition
});

const initialDiscoveredIds = discoveryState.getDiscoveredIds();
ui.setDiscovered(initialDiscoveredIds);
scene.setDiscovered(initialDiscoveredIds);
