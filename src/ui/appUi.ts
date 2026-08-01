import { discoveries, discoveryById, type DiscoveryCard, type DiscoveryId } from '../data/discoveries';
import type { Point2 } from '../data/world';

interface AppUiOptions {
  root: HTMLElement;
  onResetView: () => void;
  onLocateTraveler: () => void;
  onClearProgress: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export interface AppUi {
  setDiscovered: (ids: DiscoveryId[]) => void;
  openDiscovery: (id: DiscoveryId) => void;
  showDiscoveryToast: (card: DiscoveryCard, isNew: boolean) => void;
  setTravelerPosition: (position: Point2) => void;
}

export function createAppUi(options: AppUiOptions): AppUi {
  options.root.innerHTML = `
    <div class="game-shell">
      <header class="topbar">
        <div class="brand-block">
          <div>
            <p class="overline">公元 750 年 · 唐长安</p>
            <h1>天宝长安 <span>全城漫游</span></h1>
          </div>
        </div>
        <div class="topbar-status">
          <div class="era-chip"><span class="status-dot"></span>解释性历史复原</div>
          <div class="progress-copy"><strong id="progress-count">0 / ${discoveries.length}</strong><span>考古发现</span></div>
          <button class="find-traveler-button" id="locate-traveler" type="button" aria-label="一键找到旅人"><span>◎</span>找到旅人</button>
          <button class="icon-button" id="reset-view" type="button" aria-label="重置视角">↺</button>
        </div>
      </header>

      <main class="game-stage">
        <section class="scene-panel" aria-label="唐长安全城三维沙盘">
          <div id="scene-container" class="scene-container"></div>
          <div class="scene-vignette" aria-hidden="true"></div>
          <div class="location-plate">
            <span class="location-pin">◆</span>
            <div><small>当前区域</small><strong>长安全城</strong></div>
          </div>
          <div class="position-readout" aria-live="polite">
            <span>旅人方位</span><strong id="position-text">西门 · 起点</strong>
          </div>
          <div class="zoom-controls" aria-label="缩放控制">
            <button id="zoom-in" type="button" aria-label="拉近视角">+</button>
            <button id="zoom-out" type="button" aria-label="拉远视角">−</button>
          </div>
          <div class="controls-hint" id="controls-hint">
            <span><i>WASD</i> 行走转向</span>
            <span><i>拖</i> 旋转沙盘</span>
            <span><i>⇧拖</i> 平移街区</span>
            <span><i>滚</i> 拉近视角</span>
            <span><i>点</i> 沿街行走</span>
          </div>
          <div class="discovery-toast" id="discovery-toast" role="status" aria-live="polite"></div>
        </section>

        <aside class="archive-panel">
          <div class="archive-header">
            <div>
              <p class="overline">FIELD ARCHIVE · 实地档案</p>
              <h2>考古发现</h2>
            </div>
            <button class="text-button" id="clear-progress" type="button">清除记录</button>
          </div>
          <div class="archive-progress"><span id="progress-bar"></span></div>
          <div class="discovery-list" id="discovery-list"></div>
          <article class="archive-card" id="archive-card"></article>
          <footer class="archive-footer">
            <span>史料、考古与空间推演共同构成</span>
            <span>Prototype · 2026</span>
          </footer>
        </aside>
      </main>
    </div>
  `;

  const resetViewButton = requireElement<HTMLButtonElement>(options.root, '#reset-view');
  const locateTravelerButton = requireElement<HTMLButtonElement>(options.root, '#locate-traveler');
  const zoomInButton = requireElement<HTMLButtonElement>(options.root, '#zoom-in');
  const zoomOutButton = requireElement<HTMLButtonElement>(options.root, '#zoom-out');
  const clearProgressButton = requireElement<HTMLButtonElement>(options.root, '#clear-progress');
  const list = requireElement<HTMLElement>(options.root, '#discovery-list');
  const card = requireElement<HTMLElement>(options.root, '#archive-card');
  const progressCount = requireElement<HTMLElement>(options.root, '#progress-count');
  const progressBar = requireElement<HTMLElement>(options.root, '#progress-bar');
  const toast = requireElement<HTMLElement>(options.root, '#discovery-toast');
  const positionText = requireElement<HTMLElement>(options.root, '#position-text');
  let discoveredIds: DiscoveryId[] = [];
  let selectedId: DiscoveryId | null = null;
  let toastTimer = 0;

  resetViewButton.addEventListener('click', options.onResetView);
  locateTravelerButton.addEventListener('click', options.onLocateTraveler);
  bindRepeatButton(zoomInButton, options.onZoomIn);
  bindRepeatButton(zoomOutButton, options.onZoomOut);
  clearProgressButton.addEventListener('click', () => {
    options.onClearProgress();
    discoveredIds = [];
    selectedId = null;
    render();
  });

  function render(): void {
    progressCount.textContent = `${discoveredIds.length} / ${discoveries.length}`;
    progressBar.style.width = `${(discoveredIds.length / discoveries.length) * 100}%`;
    clearProgressButton.disabled = discoveredIds.length === 0;
    list.innerHTML = discoveries
      .map((discovery) => {
        const isFound = discoveredIds.includes(discovery.id);
        const isSelected = selectedId === discovery.id;
        return `
          <button
            class="discovery-list-item ${isFound ? 'is-found' : 'is-locked'} ${isSelected ? 'is-selected' : ''}"
            type="button"
            data-discovery-id="${discovery.id}"
            ${isFound ? '' : 'disabled'}
          >
            <span class="list-index">${isFound ? discovery.indexLabel : '·'}</span>
            <span><strong>${isFound ? discovery.title : '尚未发现'}</strong><small>${isFound ? discovery.subtitle : '沿街行走，靠近遗址'}</small></span>
            <span class="list-state">${isFound ? '阅' : '—'}</span>
          </button>
        `;
      })
      .join('');

    for (const button of list.querySelectorAll<HTMLButtonElement>('[data-discovery-id]')) {
      button.addEventListener('click', () => openDiscovery(button.dataset.discoveryId as DiscoveryId));
    }

    const selected = selectedId ? discoveryById.get(selectedId) : undefined;
    card.innerHTML = selected ? renderArchiveCard(selected) : renderArchiveIntro(discoveredIds.length);
  }

  function openDiscovery(id: DiscoveryId): void {
    if (!discoveredIds.includes(id)) {
      return;
    }
    selectedId = id;
    render();
  }

  function showDiscoveryToast(discovery: DiscoveryCard, isNew: boolean): void {
    window.clearTimeout(toastTimer);
    toast.innerHTML = `
      <span class="toast-icon">${isNew ? '✦' : '◆'}</span>
      <span><small>${isNew ? '新考古发现' : '重访遗址'}</small><strong>${discovery.title}</strong></span>
    `;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function setDiscovered(ids: DiscoveryId[]): void {
    discoveredIds = [...ids];
    if (selectedId && !discoveredIds.includes(selectedId)) {
      selectedId = null;
    }
    render();
  }

  function setTravelerPosition(position: Point2): void {
    positionText.textContent = getTravelerRegionLabel(position);
  }

  render();

  return { setDiscovered, openDiscovery, showDiscoveryToast, setTravelerPosition };
}

function bindRepeatButton(button: HTMLButtonElement, action: () => void): void {
  let repeatDelay = 0;
  let repeatTimer = 0;

  const stop = (): void => {
    window.clearTimeout(repeatDelay);
    window.clearInterval(repeatTimer);
    repeatDelay = 0;
    repeatTimer = 0;
  };

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    action();
    repeatDelay = window.setTimeout(() => {
      repeatTimer = window.setInterval(action, 90);
    }, 280);
  });
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('click', (event) => {
    if (event.detail === 0) {
      action();
    }
  });
}

export function getTravelerRegionLabel(position: Point2): string {
  const eastWest = position.z >= 264
    ? '内廷'
    : position.z >= 188
      ? '太极宫前朝'
      : position.z >= 154
        ? '承天门'
        : position.z >= 68
          ? '皇城中轴'
          : position.x > 180
            ? '朱雀大街'
    : position.x > 84
      ? '东向街廊'
      : position.x < -42
        ? '怀远坊西部'
        : position.x > 42
          ? '群贤坊东部'
          : position.x < -12
            ? '西市西部'
            : position.x > 12
              ? '西市东部'
              : '西市中街';
  const northSouth = position.z >= 154
    ? '中央'
    : position.z < -34
      ? '南坊区'
      : position.z > 34
        ? '北段'
        : position.z < -8
          ? '南段'
          : position.z > 8
            ? '北段'
            : '中央';
  return `${eastWest} · ${northSouth}`;
}

function renderArchiveIntro(foundCount: number): string {
  return `
    <div class="intro-card">
      <div class="compass-mark" aria-hidden="true"><span>北</span><i></i></div>
      <p class="overline">ARCHAEOLOGICAL WALK</p>
      <h3>${foundCount === 0 ? '从西门进入长安' : '继续你的实地调查'}</h3>
      <p>${foundCount === 0 ? '点击沙盘上的街道，让微缩旅行者沿路前行。接近重要地点时，档案会自动显现。' : `你已找到 ${foundCount} 处遗址。点击上方已解锁条目重读档案，或继续沿街探索。`}</p>
      <div class="evidence-legend">
        <span><i class="confirmed"></i>史料确认</span>
        <span><i class="interpreted"></i>复原推测</span>
        <span><i class="uncertain"></i>尚不确定</span>
      </div>
    </div>
  `;
}

function renderArchiveCard(discovery: DiscoveryCard): string {
  return `
    <div class="archive-card-heading">
      <span class="big-index">${discovery.indexLabel}</span>
      <div><p class="overline">DISCOVERY RECORD</p><h3>${discovery.title}</h3><p>${discovery.subtitle}</p></div>
    </div>
    <p class="guide-copy">${discovery.guide}</p>
    <section class="evidence-block confirmed-block"><h4><i></i>史料确认</h4><p>${discovery.evidence.confirmed}</p></section>
    <section class="evidence-block interpreted-block"><h4><i></i>复原推测</h4><p>${discovery.evidence.interpretation}</p></section>
    <section class="evidence-block uncertain-block"><h4><i></i>尚不确定</h4><p>${discovery.evidence.uncertain}</p></section>
    <section class="sources-block"><h4>资料线索</h4><ol>${discovery.sources.map((source) => `<li>${source}</li>`).join('')}</ol></section>
  `;
}

function requireElement<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing required UI element: ${selector}`);
  }
  return element;
}
