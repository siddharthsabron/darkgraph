import {
  WORLDS,
  CHAPTERS,
  NODE_MAP,
  TIMELINE_YEARS,
  TIMELINE_EVENTS,
  EVENT_MAP,
  MOTIF_PAIRS,
  EPILOGUE_DATA
} from '../data/canonicalData.js';

const WORLD_ORDER = ['ALL', 'ADAM', 'EVA', 'ORIGIN', 'LOOPHOLE'];

const SURVIVOR_CHIP_LABELS = {
  tannhaus: 'Tannhaus',
  marek_sonja: 'Marek · Sonja · Charlotte',
  regina: 'Regina',
  hannah: 'Hannah',
  katharina: 'Katharina',
  peter: 'Peter',
  wollers: 'Torben & Bernadette Wöller'
};

const SHORT_CRUMB_LABELS = {
  marek_sonja: '08.11.1971',
  tannhaus: 'Tannhaus (1986)',
  jonas: 'Jonas / Adam',
  martha: 'Martha / Eva',
  unknown: 'The Unknown',
  mikkel: 'Mikkel',
  ulrich: 'Ulrich',
  charlotte_elisabeth: 'Charlotte ↔ Elisabeth',
  noah_agnes: 'Noah & Agnes',
  claudia: 'Claudia',
  regina: 'Regina',
  hannah: 'Hannah',
  katharina: 'Katharina',
  peter: 'Peter',
  wollers: 'Wöllers'
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
}

function createSvgIcon(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const addPath = (d) => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  };

  if (kind === 'audio-on') {
    addPath('M11 5L6 9H2v6h4l5 4V5z');
    addPath('M15.54 8.46a5 5 0 0 1 0 7.07');
    addPath('M19.07 4.93a10 10 0 0 1 0 14.14');
  } else if (kind === 'audio-off') {
    addPath('M11 5L6 9H2v6h4l5 4V5z');
    addPath('M22 9l-6 6');
    addPath('M16 9l6 6');
  } else if (kind === 'reset') {
    addPath('M3 12a9 9 0 1 0 3-6.7L3 8');
    addPath('M3 3v5h5');
  } else if (kind === 'close') {
    addPath('M18 6L6 18');
    addPath('M6 6l12 12');
  } else if (kind === 'timeline') {
    addPath('M12 6v6l4 2');
    addPath('M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z');
  }

  return svg;
}

/**
 * Museum-grade dark editorial HUD and projected 3D node label overlay.
 */
export class EditorialHUD {
  /**
   * @param {{ labelRoot: HTMLElement, uiRoot: HTMLElement, store: object }} options
   */
  constructor({ labelRoot, uiRoot, store }) {
    this.labelRoot = labelRoot;
    this.uiRoot = uiRoot;
    this.store = store;

    this.disposed = false;
    this.mobileSheetCollapsed = false;
    this.pinMap = new Map();

    this._lastDrawerKey = '';
    this._lastDissolveState = null;

    this._buildUI();
    this._unsubscribe = this.store.subscribe((state, prev) => {
      this._renderState(state, prev);
    });
    this._renderState(this.store.getState(), null);
  }

  _buildUI() {
    this.uiRoot.innerHTML = '';
    this.labelRoot.innerHTML = '';

    this.rootEl = createEl('div', 'hud-root');

    // 1. Top-Left: Brand, World Filter Pills, Motif Toggle + Badge
    const topLeft = createEl('div', 'hud-top-left');

    const brand = createEl('div', 'hud-brand');
    brand.appendChild(createEl('h1', 'hud-brand__title', 'DER KNOTEN'));
    brand.appendChild(createEl('span', 'hud-brand__date', '// 08.11.1971'));
    topLeft.appendChild(brand);

    const filters = createEl('div', 'world-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'World filters');
    this.filterButtons = new Map();

    for (const worldKey of WORLD_ORDER) {
      const meta = WORLDS[worldKey];
      const btn = createEl('button', 'pill-btn');
      btn.type = 'button';
      btn.dataset.world = worldKey;
      btn.appendChild(createEl('span', 'pill-btn__swatch'));
      btn.appendChild(createEl('span', null, meta.label));
      btn.addEventListener('click', () => {
        this.store.setWorldFilter(worldKey);
      });
      filters.appendChild(btn);
      this.filterButtons.set(worldKey, btn);
    }
    topLeft.appendChild(filters);

    const motifRow = createEl('div', 'motif-row');
    this.motifBtn = createEl('button', 'motif-btn');
    this.motifBtn.type = 'button';
    this.motifBtn.appendChild(createEl('span', 'motif-btn__pulse'));
    this.motifBtn.appendChild(
      createEl('span', null, 'SONJA ↔ JONAS · MAREK ↔ MARTHA')
    );
    this.motifBtn.addEventListener('click', () => {
      this.store.toggleMotif();
    });
    motifRow.appendChild(this.motifBtn);

    this.motifBadge = createEl('div', 'motif-badge glass-panel');
    for (const pair of MOTIF_PAIRS) {
      const row = createEl('div', 'motif-badge__pair');
      row.appendChild(createEl('span', 'motif-badge__origin', pair.left));
      row.appendChild(createEl('span', 'motif-badge__arrow', '↔'));
      const rightClass =
        pair.rightNodeId === 'jonas' ? 'motif-badge__adam' : 'motif-badge__eva';
      row.appendChild(createEl('span', rightClass, pair.right));
      this.motifBadge.appendChild(row);
    }
    this.motifBadge.appendChild(
      createEl(
        'p',
        'motif-badge__caption',
        'Two angels born from the fracture carry rearranged echoes of the family on the 1971 bridge.'
      )
    );
    motifRow.appendChild(this.motifBadge);
    topLeft.appendChild(motifRow);

    this.rootEl.appendChild(topLeft);

    // 2. Top-Right: Timelines/Events, Audio Toggle & Reset View
    const topRight = createEl('div', 'hud-top-right');

    this.timelineBtn = createEl('button', 'icon-pill-btn');
    this.timelineBtn.type = 'button';
    this.timelineBtn.setAttribute('aria-pressed', 'false');
    this.timelineBtn.title = 'Timelines, Worlds & Years Index';
    const tlIconWrap = createEl('span');
    tlIconWrap.style.display = 'inline-flex';
    tlIconWrap.appendChild(createSvgIcon('timeline'));
    this.timelineBtn.appendChild(tlIconWrap);
    this.timelineBtn.appendChild(createEl('span', null, 'TIMELINES'));
    this.timelineBtn.addEventListener('click', () => {
      this.mobileSheetCollapsed = false;
      this.drawer.classList.remove('is-collapsed-sheet');
      this.store.toggleTimeline();
    });
    topRight.appendChild(this.timelineBtn);

    this.audioBtn = createEl('button', 'icon-pill-btn');
    this.audioBtn.type = 'button';
    this.audioBtn.setAttribute('aria-pressed', 'false');
    this.audioBtn.setAttribute('aria-label', 'Toggle ambient audio');
    this.audioIconWrap = createEl('span');
    this.audioIconWrap.style.display = 'inline-flex';
    this.audioLabelEl = createEl('span', 'icon-pill-btn__text--hide-sm', 'AUDIO: OFF');
    this.audioBtn.appendChild(this.audioIconWrap);
    this.audioBtn.appendChild(this.audioLabelEl);
    this.audioBtn.addEventListener('click', () => {
      this.store.toggleAudio();
    });
    topRight.appendChild(this.audioBtn);

    this.resetBtn = createEl('button', 'icon-pill-btn');
    this.resetBtn.type = 'button';
    this.resetBtn.title = 'Reset Camera View';
    const resetIconWrap = createEl('span');
    resetIconWrap.style.display = 'inline-flex';
    resetIconWrap.appendChild(createSvgIcon('reset'));
    this.resetBtn.appendChild(resetIconWrap);
    this.resetBtn.appendChild(
      createEl('span', 'icon-pill-btn__text--hide-sm', 'RESET VIEW')
    );
    this.resetBtn.addEventListener('click', () => {
      this.store.requestResetView();
    });
    topRight.appendChild(this.resetBtn);

    this.rootEl.appendChild(topRight);

    // 3. Right Editorial Drawer (Hidden by default; collapsible bottom sheet on mobile)
    this.drawer = createEl('aside', 'hud-drawer glass-panel');
    this.drawer.setAttribute('aria-label', 'Editorial detail drawer');

    const mobileBar = createEl('div', 'hud-drawer__mobile-bar');
    mobileBar.appendChild(createEl('span', 'hud-drawer__grabber'));
    mobileBar.addEventListener('click', () => {
      this.mobileSheetCollapsed = !this.mobileSheetCollapsed;
      this.drawer.classList.toggle(
        'is-collapsed-sheet',
        this.mobileSheetCollapsed
      );
    });
    this.drawer.appendChild(mobileBar);

    const drawerHeader = createEl('div', 'hud-drawer__header');
    this.drawerKicker = createEl('span', 'hud-drawer__kicker', 'CAUSAL RECORD');
    drawerHeader.appendChild(this.drawerKicker);

    const closeBtn = createEl('button', 'hud-drawer__close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close drawer');
    closeBtn.appendChild(createSvgIcon('close'));
    closeBtn.addEventListener('click', () => {
      this.mobileSheetCollapsed = false;
      this.drawer.classList.remove('is-collapsed-sheet');
      this.store.clearSelection();
    });
    drawerHeader.appendChild(closeBtn);
    this.drawer.appendChild(drawerHeader);

    this.drawerBody = createEl('div', 'hud-drawer__body');
    this.drawer.appendChild(this.drawerBody);
    this.rootEl.appendChild(this.drawer);

    // 4. Bottom-Left: 5-Step Guided Tour Stepper
    this.tourEl = createEl('div', 'hud-tour glass-panel');
    const tourTop = createEl('div', 'hud-tour__top');

    const stepGroup = createEl('div', 'hud-tour__steps');
    this.tourStepBtns = CHAPTERS.map((ch, idx) => {
      const btn = createEl('button', 'tour-step-dot', ch.step);
      btn.type = 'button';
      btn.title = ch.title;
      btn.addEventListener('click', () => {
        this._activateChapter(idx);
      });
      stepGroup.appendChild(btn);
      return btn;
    });
    tourTop.appendChild(stepGroup);

    const navGroup = createEl('div', 'hud-tour__nav');
    this.prevChapterBtn = createEl('button', 'tour-nav-btn', 'PREV');
    this.prevChapterBtn.type = 'button';
    this.prevChapterBtn.addEventListener('click', () => {
      const cur = this.store.getState().activeChapterIndex;
      const next =
        cur === null
          ? CHAPTERS.length - 1
          : (cur - 1 + CHAPTERS.length) % CHAPTERS.length;
      this._activateChapter(next);
    });

    this.nextChapterBtn = createEl('button', 'tour-nav-btn', 'NEXT');
    this.nextChapterBtn.type = 'button';
    this.nextChapterBtn.addEventListener('click', () => {
      const cur = this.store.getState().activeChapterIndex;
      const next = cur === null ? 0 : (cur + 1) % CHAPTERS.length;
      this._activateChapter(next);
    });

    navGroup.appendChild(this.prevChapterBtn);
    navGroup.appendChild(this.nextChapterBtn);
    tourTop.appendChild(navGroup);
    this.tourEl.appendChild(tourTop);

    const tourCaption = createEl('div', 'hud-tour__caption');
    this.tourTitleEl = createEl(
      'span',
      'hud-tour__title',
      'Guided Narrative Tour'
    );
    this.tourTagEl = createEl('span', 'hud-tour__tag', '5 CHAPTERS');
    tourCaption.appendChild(this.tourTitleEl);
    tourCaption.appendChild(this.tourTagEl);
    this.tourEl.appendChild(tourCaption);

    this.rootEl.appendChild(this.tourEl);

    // 5. Bottom-Center: Hero Intervene / Restore Control
    const heroWrap = createEl('div', 'hud-hero');
    this.heroBtn = createEl('button', 'hero-btn');
    this.heroBtn.type = 'button';
    this.heroProgressEl = createEl('span', 'hero-btn__progress');
    this.heroLabelEl = createEl(
      'span',
      'hero-btn__label',
      '[ INTERVENE: 08.11.1971 ]'
    );
    this.heroBtn.appendChild(this.heroProgressEl);
    this.heroBtn.appendChild(this.heroLabelEl);
    this.heroBtn.addEventListener('click', () => {
      const { dissolveState } = this.store.getState();
      if (dissolveState === 'KNOT') {
        this.store.triggerIntervene();
      } else if (dissolveState === 'COLLAPSED') {
        this.store.triggerRestore();
      }
    });
    heroWrap.appendChild(this.heroBtn);
    this.rootEl.appendChild(heroWrap);

    // 6. Collapsed Origin World Epilogue Overlay
    this.epilogueEl = createEl('section', 'hud-epilogue glass-panel');
    this.epilogueEl.setAttribute('aria-label', 'Restored Origin World Epilogue');
    this.epilogueEl.appendChild(
      createEl('div', 'hud-epilogue__status', EPILOGUE_DATA.countText)
    );
    this.epilogueEl.appendChild(
      createEl('p', 'hud-epilogue__quote', EPILOGUE_DATA.quote)
    );
    this.epilogueEl.appendChild(
      createEl(
        'p',
        'hud-epilogue__note',
        `${EPILOGUE_DATA.attribution} — ${EPILOGUE_DATA.note}`
      )
    );

    const chipRow = createEl('div', 'hud-epilogue__chips');
    this.survivorChips = new Map();
    for (const survivorId of EPILOGUE_DATA.survivorIds) {
      const chip = createEl(
        'button',
        'survivor-chip',
        SURVIVOR_CHIP_LABELS[survivorId] || NODE_MAP[survivorId]?.name || survivorId
      );
      chip.type = 'button';
      chip.addEventListener('click', () => {
        this.mobileSheetCollapsed = false;
        this.drawer.classList.remove('is-collapsed-sheet');
        this.store.selectNode(survivorId);
      });
      chipRow.appendChild(chip);
      this.survivorChips.set(survivorId, chip);
    }
    this.epilogueEl.appendChild(chipRow);
    this.rootEl.appendChild(this.epilogueEl);

    this.uiRoot.appendChild(this.rootEl);
  }

  _activateChapter(index) {
    this.mobileSheetCollapsed = false;
    this.drawer.classList.remove('is-collapsed-sheet');
    if (this.store.getState().selectedNodeId) {
      this.store.setState({ selectedNodeId: null });
    }
    this.store.selectChapter(index);
  }

  _renderState(state) {
    if (this.disposed) return;

    // Dissolution dimming state
    const isDissolving =
      state.dissolveState === 'DISSOLVING' ||
      state.dissolveState === 'RESTORING';
    this.rootEl.classList.toggle('is-dissolving', isDissolving);
    this.rootEl.classList.toggle(
      'is-collapsed',
      state.dissolveState === 'COLLAPSED'
    );

    // World filters
    for (const [key, btn] of this.filterButtons.entries()) {
      btn.classList.toggle('is-active', state.worldFilter === key);
    }

    // Motif toggle & anagram badge
    this.motifBtn.classList.toggle('is-active', state.motifOverlay);
    this.motifBtn.setAttribute('aria-pressed', String(state.motifOverlay));
    this.motifBadge.classList.toggle('is-visible', state.motifOverlay);

    // Timelines toggle
    if (this.timelineBtn) {
      this.timelineBtn.classList.toggle('is-active', Boolean(state.timelineOpen));
      this.timelineBtn.setAttribute('aria-pressed', String(Boolean(state.timelineOpen)));
    }

    // Audio toggle
    this.audioBtn.classList.toggle('is-active', state.audioEnabled);
    this.audioBtn.setAttribute('aria-pressed', String(state.audioEnabled));
    this.audioLabelEl.textContent = state.audioEnabled
      ? 'AUDIO: ON'
      : 'AUDIO: OFF';
    if (this._lastAudioState !== state.audioEnabled) {
      this._lastAudioState = state.audioEnabled;
      this.audioIconWrap.innerHTML = '';
      this.audioIconWrap.appendChild(
        createSvgIcon(state.audioEnabled ? 'audio-on' : 'audio-off')
      );
    }

    // Guided Tour stepper
    this.tourStepBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', state.activeChapterIndex === idx);
    });
    if (
      state.activeChapterIndex !== null &&
      CHAPTERS[state.activeChapterIndex]
    ) {
      const ch = CHAPTERS[state.activeChapterIndex];
      this.tourTitleEl.textContent = ch.title;
      this.tourTagEl.textContent = `STEP ${ch.step} / 05`;
    } else {
      this.tourTitleEl.textContent = 'Guided Narrative Tour';
      this.tourTagEl.textContent = '5 CHAPTERS';
    }

    // Hero CTA
    const pct = Math.round(
      Math.max(0, Math.min(1, state.dissolveProgress || 0)) * 100
    );
    if (state.dissolveState === 'DISSOLVING') {
      this.heroBtn.disabled = true;
      this.heroBtn.classList.remove('is-collapsed');
      this.heroLabelEl.textContent = `INTERVENING · 08.11.1971 (${pct}%)`;
      this.heroProgressEl.style.width = `${pct}%`;
    } else if (state.dissolveState === 'COLLAPSED') {
      this.heroBtn.disabled = false;
      this.heroBtn.classList.add('is-collapsed');
      this.heroLabelEl.textContent = '[ RESTORE THE KNOT ∞ ]';
      this.heroProgressEl.style.width = '0%';
    } else if (state.dissolveState === 'RESTORING') {
      this.heroBtn.disabled = true;
      this.heroBtn.classList.remove('is-collapsed');
      this.heroLabelEl.textContent = `RESTORING THE KNOT (${pct}%)`;
      this.heroProgressEl.style.width = `${pct}%`;
    } else {
      this.heroBtn.disabled = false;
      this.heroBtn.classList.remove('is-collapsed');
      this.heroLabelEl.textContent = '[ INTERVENE: 08.11.1971 ]';
      this.heroProgressEl.style.width = '0%';
    }

    // Epilogue overlay
    const isCollapsed = state.dissolveState === 'COLLAPSED';
    this.epilogueEl.classList.toggle('is-visible', isCollapsed);
    for (const [id, chip] of this.survivorChips.entries()) {
      chip.classList.toggle('is-selected', state.selectedNodeId === id);
    }

    // Right Editorial Drawer (only open when a node or chapter is selected)
    this._renderDrawer(state);
  }

  _renderDrawer(state) {
    const node = state.selectedNodeId ? NODE_MAP[state.selectedNodeId] : null;
    const chapter =
      state.activeChapterIndex !== null
        ? CHAPTERS[state.activeChapterIndex] || null
        : null;
    const isTimeline = Boolean(state.timelineOpen);

    const shouldOpen = Boolean(isTimeline || node || chapter);
    this.drawer.classList.toggle('is-open', shouldOpen);

    if (!shouldOpen) {
      this._lastDrawerKey = '';
      return;
    }

    const drawerKey = isTimeline
      ? `timeline:${state.worldFilter}:${state.selectedYear}:${state.activeEventId || ''}:${state.dissolveState}`
      : node
      ? `node:${node.id}:${state.dissolveState}`
      : `chapter:${chapter.id}:${state.dissolveState}`;
    if (drawerKey === this._lastDrawerKey) return;
    this._lastDrawerKey = drawerKey;

    // Expand mobile sheet automatically when user picks a new node, chapter, or timeline
    this.mobileSheetCollapsed = false;
    this.drawer.classList.remove('is-collapsed-sheet');
    this.drawerBody.innerHTML = '';

    if (isTimeline) {
      this._renderTimelineDrawer(state);
    } else if (node) {
      this._renderNodeDrawer(node);
    } else if (chapter) {
      this._renderChapterDrawer(chapter);
    }
  }

  _getWorldToneClass(worldId) {
    if (worldId === 'ADAM') return 'is-gold';
    if (worldId === 'EVA') return 'is-cyan';
    if (worldId === 'LOOPHOLE') return 'is-loophole';
    return '';
  }

  _createWorldBadge(worldId) {
    const label = WORLDS[worldId]?.shortLabel || worldId;
    const tone =
      worldId === 'ADAM'
        ? 'is-adam'
        : worldId === 'EVA'
        ? 'is-eva'
        : worldId === 'LOOPHOLE'
        ? 'is-loophole'
        : 'is-origin';
    return createEl('span', `world-tag ${tone}`, label);
  }

  _renderTimelineDrawer(state) {
    this.drawerKicker.textContent = 'TIMELINES · WORLDS · YEARS';

    const yearStrip = createEl('div', 'year-strip');
    for (const yr of TIMELINE_YEARS) {
      const pill = createEl('button', 'year-pill', yr);
      pill.type = 'button';
      pill.classList.toggle('is-active', state.selectedYear === yr);
      pill.addEventListener('click', () => {
        this.store.setSelectedYear(yr);
      });
      yearStrip.appendChild(pill);
    }
    this.drawerBody.appendChild(yearStrip);

    const filtered = TIMELINE_EVENTS.filter((evt) => {
      const yearOk = state.selectedYear === 'ALL' || evt.year === state.selectedYear;
      const worldOk = state.worldFilter === 'ALL' || evt.world === state.worldFilter;
      return yearOk && worldOk;
    });

    const summaryRow = createEl('div', 'timeline-meta-row');
    summaryRow.appendChild(
      createEl(
        'span',
        'timeline-meta-row__count',
        `${filtered.length} EVENT${filtered.length === 1 ? '' : 'S'} · ${WORLDS[state.worldFilter]?.label || 'ALL WORLDS'}`
      )
    );
    if (state.worldFilter !== 'ALL' || state.selectedYear !== 'ALL') {
      const resetFilterBtn = createEl('button', 'timeline-reset-btn', 'SHOW ALL');
      resetFilterBtn.type = 'button';
      resetFilterBtn.addEventListener('click', () => {
        this.store.setWorldFilter('ALL');
        this.store.setSelectedYear('ALL');
      });
      summaryRow.appendChild(resetFilterBtn);
    }
    this.drawerBody.appendChild(summaryRow);

    if (filtered.length === 0) {
      this.drawerBody.appendChild(
        createEl(
          'p',
          'hud-drawer__summary',
          'No canonical events match this World + Year filter combination.'
        )
      );
      return;
    }

    const list = createEl('div', 'event-list');
    for (const evt of filtered) {
      const card = createEl(
        'button',
        `event-card${state.activeEventId === evt.id ? ' is-active' : ''}`
      );
      card.type = 'button';

      const topMeta = createEl('div', 'event-card__meta');
      topMeta.appendChild(createEl('span', 'event-card__date', evt.date));
      topMeta.appendChild(this._createWorldBadge(evt.world));
      card.appendChild(topMeta);

      card.appendChild(createEl('div', 'event-card__timeline', evt.timeline));
      card.appendChild(createEl('div', 'event-card__title', evt.title));
      card.appendChild(createEl('p', 'event-card__summary', evt.summary));

      const footer = createEl('div', 'event-card__footer');
      const nodeLabel = SHORT_CRUMB_LABELS[evt.nodeId] || NODE_MAP[evt.nodeId]?.name || evt.nodeId;
      footer.appendChild(createEl('span', 'event-card__link', `ANCHOR: ${nodeLabel}`));
      footer.appendChild(createEl('span', 'event-card__pulse', 'TRACE → 1971'));
      card.appendChild(footer);

      card.addEventListener('click', () => {
        this.store.selectEvent(evt);
      });

      list.appendChild(card);
    }
    this.drawerBody.appendChild(list);
  }

  _renderNodeDrawer(node) {
    this.drawerKicker.textContent = 'CAUSAL NODE';

    const grid = createEl('div', 'telemetry-grid');

    const worldCell = createEl('div');
    worldCell.appendChild(createEl('span', 'telemetry-label', 'WORLD'));
    worldCell.appendChild(
      createEl(
        'span',
        `telemetry-value ${this._getWorldToneClass(node.world)}`,
        WORLDS[node.world]?.label || node.world
      )
    );
    grid.appendChild(worldCell);

    const erasCell = createEl('div');
    erasCell.appendChild(createEl('span', 'telemetry-label', 'YEARS / ERAS'));
    erasCell.appendChild(createEl('span', 'telemetry-value', node.eras));
    grid.appendChild(erasCell);

    if (node.timeline) {
      const tlCell = createEl('div', 'telemetry-cell--full');
      tlCell.appendChild(createEl('span', 'telemetry-label', 'TIMELINE TRACK'));
      tlCell.appendChild(createEl('span', 'telemetry-value', node.timeline));
      grid.appendChild(tlCell);
    }

    const statusCell = createEl('div', 'telemetry-cell--full');
    statusCell.appendChild(createEl('span', 'telemetry-label', 'STATUS'));
    const statusTone = node.dissolves ? 'is-gold' : '';
    statusCell.appendChild(
      createEl('span', `telemetry-value ${statusTone}`, node.status)
    );
    grid.appendChild(statusCell);

    this.drawerBody.appendChild(grid);

    this.drawerBody.appendChild(createEl('h2', 'hud-drawer__title', node.name));
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__subtitle', node.subtitle)
    );
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__summary', node.summary)
    );

    if (Array.isArray(node.keyEvents) && node.keyEvents.length > 0) {
      this.drawerBody.appendChild(
        createEl('div', 'drawer-section-label', 'TIMELINE EVENTS (WORLD · YEAR)')
      );
      const keyList = createEl('div', 'key-event-list');
      for (const ke of node.keyEvents) {
        const row = createEl('div', 'key-event-row');
        const head = createEl('div', 'key-event-row__head');
        head.appendChild(createEl('span', 'key-event-row__date', ke.date || ke.year));
        head.appendChild(this._createWorldBadge(ke.world));
        row.appendChild(head);
        row.appendChild(createEl('div', 'key-event-row__label', ke.label));
        keyList.appendChild(row);
      }
      this.drawerBody.appendChild(keyList);
    }

    if (Array.isArray(node.chainTo1971) && node.chainTo1971.length > 0) {
      this.drawerBody.appendChild(
        createEl('div', 'drawer-section-label', 'CAUSAL CHAIN TO 08.11.1971')
      );
      const chainWrap = createEl('div', 'breadcrumb-chain');
      node.chainTo1971.forEach((crumbId, index) => {
        if (index > 0) {
          chainWrap.appendChild(createEl('span', 'crumb-sep', '→'));
        }
        const label =
          SHORT_CRUMB_LABELS[crumbId] || NODE_MAP[crumbId]?.name || crumbId;
        const btn = createEl(
          'button',
          `crumb-btn${crumbId === node.id ? ' is-current' : ''}`,
          label
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          this.store.selectNode(crumbId);
        });
        chainWrap.appendChild(btn);
      });
      this.drawerBody.appendChild(chainWrap);
    }

    const pulseBtn = createEl(
      'button',
      'pulse-btn',
      '[ TRACE PULSE → 1971 ]'
    );
    pulseBtn.type = 'button';
    pulseBtn.addEventListener('click', () => {
      this.store.emitPulse(node.id);
    });
    this.drawerBody.appendChild(pulseBtn);
  }

  _renderChapterDrawer(chapter) {
    this.drawerKicker.textContent = `GUIDED TOUR · ${chapter.step} / 05`;

    const grid = createEl('div', 'telemetry-grid');

    const worldCell = createEl('div');
    worldCell.appendChild(createEl('span', 'telemetry-label', 'WORLD'));
    worldCell.appendChild(
      createEl(
        'span',
        `telemetry-value ${this._getWorldToneClass(chapter.world)}`,
        WORLDS[chapter.world]?.label || chapter.world || 'ALL WORLDS'
      )
    );
    grid.appendChild(worldCell);

    const yearsCell = createEl('div');
    yearsCell.appendChild(createEl('span', 'telemetry-label', 'YEARS'));
    yearsCell.appendChild(
      createEl(
        'span',
        'telemetry-value',
        Array.isArray(chapter.years) ? chapter.years.join(' · ') : '1971'
      )
    );
    grid.appendChild(yearsCell);

    if (chapter.timeline) {
      const tlCell = createEl('div', 'telemetry-cell--full');
      tlCell.appendChild(createEl('span', 'telemetry-label', 'TIMELINE'));
      tlCell.appendChild(createEl('span', 'telemetry-value', chapter.timeline));
      grid.appendChild(tlCell);
    }

    this.drawerBody.appendChild(grid);
    this.drawerBody.appendChild(
      createEl('h2', 'hud-drawer__title', chapter.title)
    );
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__subtitle', chapter.subtitle)
    );
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__summary', chapter.description)
    );

    if (Array.isArray(chapter.eventIds) && chapter.eventIds.length > 0) {
      this.drawerBody.appendChild(
        createEl('div', 'drawer-section-label', 'TIMELINE EVENTS IN CHAPTER')
      );
      const keyList = createEl('div', 'key-event-list');
      for (const evtId of chapter.eventIds) {
        const evt = EVENT_MAP[evtId];
        if (!evt) continue;
        const row = createEl('button', 'key-event-row is-interactive');
        row.type = 'button';
        const head = createEl('div', 'key-event-row__head');
        head.appendChild(createEl('span', 'key-event-row__date', evt.date));
        head.appendChild(this._createWorldBadge(evt.world));
        head.appendChild(createEl('span', 'key-event-row__tl', evt.timeline));
        row.appendChild(head);
        row.appendChild(createEl('div', 'key-event-row__label', evt.title));
        row.addEventListener('click', () => {
          this.store.selectNode(evt.nodeId);
        });
        keyList.appendChild(row);
      }
      this.drawerBody.appendChild(keyList);
    }

    if (Array.isArray(chapter.focusNodes) && chapter.focusNodes.length > 0) {
      this.drawerBody.appendChild(
        createEl('div', 'drawer-section-label', 'FEATURED NODES')
      );
      const chips = createEl('div', 'featured-chips');
      for (const id of chapter.focusNodes) {
        const targetNode = NODE_MAP[id];
        if (!targetNode) continue;
        const chip = createEl(
          'button',
          'featured-chip',
          SHORT_CRUMB_LABELS[id] || targetNode.name
        );
        chip.type = 'button';
        chip.addEventListener('click', () => {
          this.store.selectNode(id);
        });
        chips.appendChild(chip);
      }
      this.drawerBody.appendChild(chips);
    }

    if (chapter.primaryNodeId && NODE_MAP[chapter.primaryNodeId]) {
      this.drawerBody.appendChild(
        createEl('div', 'drawer-section-label', 'CAUSAL TRACE')
      );
      const pulseBtn = createEl(
        'button',
        'pulse-btn',
        '[ TRACE PULSE → 1971 ]'
      );
      pulseBtn.type = 'button';
      pulseBtn.addEventListener('click', () => {
        this.store.emitPulse(chapter.primaryNodeId);
      });
      this.drawerBody.appendChild(pulseBtn);
    }
  }

  /**
   * Renders minimal crisp floating node pins from CausalGraph.getProjectedLabels().
   * Only shows pins for root, selected, hovered, chapter-highlighted, or collapsed-survivor nodes.
   * @param {Array<{ id: string, name: string, subtitle?: string, world: string, x: number, y: number, visible: boolean, isSelected?: boolean, isHovered?: boolean, isHighlighted?: boolean, isSurvivor?: boolean, dissolves?: boolean }>} projectedLabels
   */
  updateLabels(projectedLabels = []) {
    if (this.disposed) return;

    const { dissolveState, selectedNodeId } = this.store.getState();
    const isCollapsed = dissolveState === 'COLLAPSED';
    const seen = new Set();

    for (const item of projectedLabels) {
      const isRoot = item.id === 'marek_sonja' || item.id === 'tannhaus';
      const shouldShow =
        item.visible &&
        (!isCollapsed || !item.dissolves) &&
        (isRoot ||
          item.isSelected ||
          item.isHovered ||
          item.isHighlighted ||
          (isCollapsed && item.isSurvivor));

      let pin = this.pinMap.get(item.id);
      if (!shouldShow) {
        if (pin) {
          pin.style.display = 'none';
        }
        continue;
      }

      seen.add(item.id);

      if (!pin) {
        pin = this._createPin(item);
        this.pinMap.set(item.id, pin);
        this.labelRoot.appendChild(pin);
      }

      pin.style.display = 'inline-flex';
      pin.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -100%)`;

      const isSelected = Boolean(item.isSelected || selectedNodeId === item.id);
      pin.classList.toggle('is-selected', isSelected);
      pin.classList.toggle('is-hovered', Boolean(item.isHovered));
      pin.classList.toggle('is-highlighted', Boolean(item.isHighlighted));
      pin.classList.toggle('is-survivor', Boolean(item.isSurvivor));
      pin.classList.toggle('is-root', isRoot);

      // Subtle z-ordering so selected/hovered pins sit on top
      pin.style.zIndex = isSelected ? '15' : item.isHovered ? '14' : '11';
    }

    // Hide any stale pins not present in this frame's array
    for (const [id, pin] of this.pinMap.entries()) {
      if (!seen.has(id)) {
        pin.style.display = 'none';
      }
    }
  }

  _createPin(item) {
    const pin = createEl('button', `node-pin world-${item.world || 'ORIGIN'}`);
    pin.type = 'button';
    pin.dataset.nodeId = item.id;

    const pill = createEl('span', 'node-pin__pill');
    pill.appendChild(createEl('span', 'node-pin__dot'));
    pill.appendChild(
      createEl(
        'span',
        'node-pin__label',
        SHORT_CRUMB_LABELS[item.id] || item.name
      )
    );

    if (item.id === 'marek_sonja') {
      pill.appendChild(createEl('span', 'node-pin__sub', 'ROOT'));
    } else if (item.id === 'claudia') {
      pill.appendChild(createEl('span', 'node-pin__sub', '2020'));
    }

    pin.appendChild(pill);
    pin.appendChild(createEl('span', 'node-pin__stem'));

    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      this.mobileSheetCollapsed = false;
      this.drawer.classList.remove('is-collapsed-sheet');
      this.store.selectNode(item.id);
    });

    pin.addEventListener('pointerenter', () => {
      this.store.setHoveredNode(item.id);
    });

    pin.addEventListener('pointerleave', () => {
      if (this.store.getState().hoveredNodeId === item.id) {
        this.store.setHoveredNode(null);
      }
    });

    return pin;
  }

  /**
   * Unsubscribes store listeners and removes all HUD/label DOM elements.
   */
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this._unsubscribe) {
      this._unsubscribe();
      this._unsubscribe = null;
    }
    this.pinMap.clear();
    if (this.uiRoot) this.uiRoot.innerHTML = '';
    if (this.labelRoot) this.labelRoot.innerHTML = '';
  }
}
