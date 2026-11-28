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
import { shareExperience, downloadPoster } from './ShareCard.js';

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
  } else if (kind === 'share') {
    addPath('M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8');
    addPath('M16 6l-4-4-4 4');
    addPath('M12 2v13');
  }

  return svg;
}

/**
 * Museum-grade dark editorial HUD with dual Newcomer/Full-Lore experience,
 * mobile-first Story Next->Next navigation, and share/poster controls.
 */
export class EditorialHUD {
  /**
   * @param {{ labelRoot: HTMLElement, uiRoot: HTMLElement, store: object, getSceneEngine?: () => object }} options
   */
  constructor({ labelRoot, uiRoot, store, getSceneEngine = null }) {
    this.labelRoot = labelRoot;
    this.uiRoot = uiRoot;
    this.store = store;
    this.getSceneEngine = getSceneEngine;

    this.disposed = false;
    this.mobileSheetCollapsed = false;
    this.pinMap = new Map();

    this._lastDrawerKey = '';
    this._lastModeForFilters = null;
    this._lastModeForEpilogue = null;
    this._lastAudioState = null;
    this._swipeStart = null;

    this._buildUI();
    this._bindKeyboardAndSwipe();
    this._unsubscribe = this.store.subscribe((state, prev) => {
      this._renderState(state, prev);
    });
    this._renderState(this.store.getState(), null);
  }

  _isNewcomer(state = this.store.getState()) {
    return state.experienceMode === 'NEWCOMER';
  }

  _getNodeLabel(id, state = this.store.getState()) {
    const node = NODE_MAP[id];
    if (!node) return id;
    if (this._isNewcomer(state) && node.newcomer) {
      return node.newcomer.shortName || node.newcomer.name;
    }
    return SHORT_CRUMB_LABELS[id] || node.name;
  }

  _buildUI() {
    this.uiRoot.innerHTML = '';
    this.labelRoot.innerHTML = '';

    this.rootEl = createEl('div', 'hud-root');

    // 1. Top-Left: Brand, World Filter Pills, Mode & Motif Toggles
    const topLeft = createEl('div', 'hud-top-left');

    const brand = createEl('div', 'hud-brand');
    brand.appendChild(createEl('h1', 'hud-brand__title', 'DER KNOTEN'));
    this.brandDateEl = createEl('span', 'hud-brand__date', '// 3 WORLDS');
    brand.appendChild(this.brandDateEl);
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
      const labelSpan = createEl('span', 'pill-btn__label', meta.label);
      btn.appendChild(labelSpan);
      btn.addEventListener('click', () => {
        this.store.setWorldFilter(worldKey);
      });
      filters.appendChild(btn);
      this.filterButtons.set(worldKey, { btn, labelSpan });
    }
    topLeft.appendChild(filters);

    const motifRow = createEl('div', 'motif-row');
    const toggleCluster = createEl('div', 'motif-toggle-cluster');

    this.modeToggleBtn = createEl('button', 'mode-pill-btn');
    this.modeToggleBtn.type = 'button';
    this.modeToggleBtn.title = 'Switch between No-Spoiler Story and Full Lore';
    this.modeDotEl = createEl('span', 'mode-pill-btn__dot');
    this.modeTextEl = createEl('span', null, 'NO SPOILERS');
    this.modeToggleBtn.appendChild(this.modeDotEl);
    this.modeToggleBtn.appendChild(this.modeTextEl);
    this.modeToggleBtn.addEventListener('click', () => {
      const next = this._isNewcomer() ? 'LORE' : 'NEWCOMER';
      this.store.setExperienceMode(next);
    });
    toggleCluster.appendChild(this.modeToggleBtn);

    this.motifBtn = createEl('button', 'motif-btn');
    this.motifBtn.type = 'button';
    this.motifBtn.appendChild(createEl('span', 'motif-btn__pulse'));
    this.motifLabelEl = createEl('span', null, 'SONJA ↔ JONAS · MAREK ↔ MARTHA');
    this.motifBtn.appendChild(this.motifLabelEl);
    this.motifBtn.addEventListener('click', () => {
      this.store.toggleMotif();
    });
    toggleCluster.appendChild(this.motifBtn);

    motifRow.appendChild(toggleCluster);

    this.motifBadge = createEl('div', 'motif-badge glass-panel');
    this._renderMotifBadgeContent();
    motifRow.appendChild(this.motifBadge);
    topLeft.appendChild(motifRow);

    this.rootEl.appendChild(topLeft);

    // 2. Top-Right: Share, Timelines, Audio Toggle & Reset View
    const topRight = createEl('div', 'hud-top-right');

    this.shareBtn = createEl('button', 'icon-pill-btn');
    this.shareBtn.type = 'button';
    this.shareBtn.setAttribute('aria-label', 'Share experience link');
    this.shareBtn.title = 'Share Link';
    const shareIconWrap = createEl('span');
    shareIconWrap.style.display = 'inline-flex';
    shareIconWrap.appendChild(createSvgIcon('share'));
    this.shareBtn.appendChild(shareIconWrap);
    this.shareBtn.appendChild(createEl('span', 'icon-pill-btn__text--hide-sm', 'SHARE'));
    this.shareBtn.addEventListener('click', () => {
      shareExperience(this.store);
    });
    topRight.appendChild(this.shareBtn);

    this.timelineBtn = createEl('button', 'icon-pill-btn');
    this.timelineBtn.type = 'button';
    this.timelineBtn.setAttribute('aria-pressed', 'false');
    this.timelineBtn.setAttribute('aria-label', 'Timelines, Worlds and Years Index');
    this.timelineBtn.title = 'Timelines, Worlds & Years Index';
    const tlIconWrap = createEl('span');
    tlIconWrap.style.display = 'inline-flex';
    tlIconWrap.appendChild(createSvgIcon('timeline'));
    this.timelineBtn.appendChild(tlIconWrap);
    this.timelineBtn.appendChild(createEl('span', 'icon-pill-btn__text--hide-sm', 'TIMELINES'));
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
    this.resetBtn.setAttribute('aria-label', 'Reset Camera View');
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

    // 3. Right Editorial Drawer (Desktop) / Story Card Bottom Sheet (Mobile)
    this.drawer = createEl('aside', 'hud-drawer glass-panel');
    this.drawer.setAttribute('aria-label', 'Editorial detail drawer');

    const mobileBar = createEl('div', 'hud-drawer__mobile-bar');
    mobileBar.appendChild(createEl('span', 'hud-drawer__grabber'));
    mobileBar.addEventListener('click', () => {
      this.mobileSheetCollapsed = !this.mobileSheetCollapsed;
      this.drawer.classList.toggle('is-collapsed-sheet', this.mobileSheetCollapsed);
      this._syncDrawerOpenClass();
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

    this.drawerProgressWrap = createEl('div', 'story-progress-bar');
    this.storySegments = CHAPTERS.map((ch, idx) => {
      const seg = createEl('button', 'story-progress-seg');
      seg.type = 'button';
      seg.setAttribute('aria-label', `Chapter ${ch.step}`);
      seg.addEventListener('click', () => {
        this._activateChapter(idx);
      });
      this.drawerProgressWrap.appendChild(seg);
      return seg;
    });
    this.drawer.appendChild(this.drawerProgressWrap);

    this.drawerBody = createEl('div', 'hud-drawer__body');
    this.drawer.appendChild(this.drawerBody);

    this.drawerFooter = createEl('div', 'drawer-story-footer');
    this.drawer.appendChild(this.drawerFooter);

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
    this.prevChapterBtn.addEventListener('click', () => this._stepChapter(-1));

    this.nextChapterBtn = createEl('button', 'tour-nav-btn', 'NEXT');
    this.nextChapterBtn.type = 'button';
    this.nextChapterBtn.addEventListener('click', () => this._stepChapter(1));

    navGroup.appendChild(this.prevChapterBtn);
    navGroup.appendChild(this.nextChapterBtn);
    tourTop.appendChild(navGroup);
    this.tourEl.appendChild(tourTop);

    const tourCaption = createEl('div', 'hud-tour__caption');
    this.tourTitleEl = createEl('span', 'hud-tour__title', '60-Second Guided Story');
    this.tourTagEl = createEl('span', 'hud-tour__tag', '5 STEPS');
    tourCaption.appendChild(this.tourTitleEl);
    tourCaption.appendChild(this.tourTagEl);
    this.tourEl.appendChild(tourCaption);

    this.rootEl.appendChild(this.tourEl);

    // 5. Bottom-Center: Hero Intervene / Restore Control
    const heroWrap = createEl('div', 'hud-hero');
    this.heroBtn = createEl('button', 'hero-btn');
    this.heroBtn.type = 'button';
    this.heroProgressEl = createEl('span', 'hero-btn__progress');
    this.heroLabelEl = createEl('span', 'hero-btn__label', '[ BREAK THE KNOT ]');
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
    this._renderEpilogueContent(this.store.getState());
    this.rootEl.appendChild(this.epilogueEl);

    // 7. Viral Opening Hook Overlay
    this.introEl = createEl('section', 'hud-intro');
    this.introEl.setAttribute('aria-label', 'Welcome to DER KNOTEN');
    const introCard = createEl('div', 'hud-intro__card glass-panel');

    introCard.appendChild(
      createEl(
        'div',
        'hud-intro__eyebrow',
        'INTERACTIVE 3D EXPERIENCE · 161,000 GPU PARTICLES'
      )
    );
    introCard.appendChild(
      createEl(
        'h2',
        'hud-intro__headline',
        'What if two entire universes existed because of one rainy night?'
      )
    );
    introCard.appendChild(
      createEl(
        'p',
        'hud-intro__subcopy',
        'Explore the 33-year time-loop architecture of Netflix’s DARK — crafted for both first-time visitors and dedicated fans.'
      )
    );

    const introActions = createEl('div', 'hud-intro__actions');

    const newcomerBtn = createEl('button', 'intro-cta intro-cta--primary');
    newcomerBtn.type = 'button';
    newcomerBtn.appendChild(
      createEl('span', 'intro-cta__title', 'START 60-SEC STORY · NO SPOILERS')
    );
    newcomerBtn.appendChild(
      createEl('span', 'intro-cta__desc', 'Never watched DARK? Begin spoiler-free.')
    );
    newcomerBtn.addEventListener('click', () => {
      this.store.startExperience('NEWCOMER', { openTour: true });
    });
    introActions.appendChild(newcomerBtn);

    const loreBtn = createEl('button', 'intro-cta intro-cta--secondary');
    loreBtn.type = 'button';
    loreBtn.appendChild(
      createEl('span', 'intro-cta__title', 'FULL LORE · I’VE WATCHED DARK')
    );
    loreBtn.appendChild(
      createEl('span', 'intro-cta__desc', 'Unlock all canon names, 08.11.1971 & paradoxes.')
    );
    loreBtn.addEventListener('click', () => {
      this.store.startExperience('LORE', { openTour: true });
    });
    introActions.appendChild(loreBtn);

    introCard.appendChild(introActions);

    const skipBtn = createEl('button', 'intro-skip-btn', 'Skip intro · Explore 3D freely');
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', () => {
      this.store.dismissIntro();
    });
    introCard.appendChild(skipBtn);

    this.introEl.appendChild(introCard);
    this.rootEl.appendChild(this.introEl);

    // 8. Toast notification pill
    this.toastEl = createEl('div', 'hud-toast');
    this.toastEl.setAttribute('role', 'status');
    this.toastEl.setAttribute('aria-live', 'polite');
    this.rootEl.appendChild(this.toastEl);

    this.uiRoot.appendChild(this.rootEl);
  }

  _renderMotifBadgeContent(state = this.store.getState()) {
    const isNewcomer = this._isNewcomer(state);
    this.motifBadge.innerHTML = '';

    for (const pair of MOTIF_PAIRS) {
      const row = createEl('div', 'motif-badge__pair');
      row.appendChild(
        createEl('span', 'motif-badge__origin', isNewcomer ? pair.newcomerLeft : pair.left)
      );
      row.appendChild(createEl('span', 'motif-badge__arrow', '↔'));
      const rightClass =
        pair.rightNodeId === 'jonas' ? 'motif-badge__adam' : 'motif-badge__eva';
      row.appendChild(
        createEl('span', rightClass, isNewcomer ? pair.newcomerRight : pair.right)
      );
      this.motifBadge.appendChild(row);
    }

    this.motifBadge.appendChild(
      createEl(
        'p',
        'motif-badge__caption',
        isNewcomer
          ? 'Both mirrored timelines carry resonant echoes pointing straight back to the 1971 anchor.'
          : 'Two angels born from the fracture carry rearranged echoes of the family on the 1971 bridge.'
      )
    );
  }

  _renderEpilogueContent(state) {
    const isNewcomer = this._isNewcomer(state);
    this.epilogueEl.innerHTML = '';

    const data = isNewcomer ? EPILOGUE_DATA.newcomer : EPILOGUE_DATA;

    this.epilogueEl.appendChild(createEl('div', 'hud-epilogue__status', data.countText));
    this.epilogueEl.appendChild(createEl('p', 'hud-epilogue__quote', data.quote));
    this.epilogueEl.appendChild(
      createEl('p', 'hud-epilogue__note', `${data.attribution} — ${data.note}`)
    );

    const chipRow = createEl('div', 'hud-epilogue__chips');
    this.survivorChips = new Map();
    for (const survivorId of EPILOGUE_DATA.survivorIds) {
      const label = isNewcomer
        ? this._getNodeLabel(survivorId, state)
        : SURVIVOR_CHIP_LABELS[survivorId] || NODE_MAP[survivorId]?.name || survivorId;
      const chip = createEl('button', 'survivor-chip', label);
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

    const viralRow = createEl('div', 'hud-epilogue__actions');

    const shareBtn = createEl('button', 'epilogue-action-btn is-primary', 'SHARE LINK');
    shareBtn.type = 'button';
    shareBtn.addEventListener('click', () => {
      shareExperience(this.store);
    });
    viralRow.appendChild(shareBtn);

    const posterBtn = createEl('button', 'epilogue-action-btn', 'SAVE POSTER PNG');
    posterBtn.type = 'button';
    posterBtn.addEventListener('click', () => {
      const sceneEngine = this.getSceneEngine ? this.getSceneEngine() : null;
      downloadPoster(sceneEngine, this.store);
    });
    viralRow.appendChild(posterBtn);

    if (isNewcomer) {
      const unlockBtn = createEl('button', 'epilogue-action-btn is-unlock', 'UNLOCK FULL LORE');
      unlockBtn.type = 'button';
      unlockBtn.addEventListener('click', () => {
        this.store.setExperienceMode('LORE');
      });
      viralRow.appendChild(unlockBtn);
    }

    this.epilogueEl.appendChild(viralRow);
  }

  _bindKeyboardAndSwipe() {
    this._onKeyDown = (e) => {
      const state = this.store.getState();
      if (state.introVisible) return;
      if (e.key === 'Escape') {
        this.store.clearSelection();
      } else if (state.activeChapterIndex !== null && !state.selectedNodeId && !state.timelineOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this._stepChapter(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this._stepChapter(-1);
        }
      }
    };
    window.addEventListener('keydown', this._onKeyDown);

    this._onTouchStart = (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      this._swipeStart = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
    };

    this._onTouchEnd = (e) => {
      if (!this._swipeStart || !e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - this._swipeStart.x;
      const dy = e.changedTouches[0].clientY - this._swipeStart.y;
      this._swipeStart = null;

      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      const state = this.store.getState();
      if (state.activeChapterIndex === null || state.timelineOpen || state.selectedNodeId) return;

      if (dx < 0) {
        this._stepChapter(1);
      } else {
        this._stepChapter(-1);
      }
    };

    this.drawer.addEventListener('touchstart', this._onTouchStart, { passive: true });
    this.drawer.addEventListener('touchend', this._onTouchEnd, { passive: true });
  }

  _stepChapter(delta) {
    const cur = this.store.getState().activeChapterIndex;
    const next =
      cur === null
        ? delta > 0
          ? 0
          : CHAPTERS.length - 1
        : (cur + delta + CHAPTERS.length) % CHAPTERS.length;
    this._activateChapter(next);
  }

  _activateChapter(index) {
    this.mobileSheetCollapsed = false;
    this.drawer.classList.remove('is-collapsed-sheet');
    if (this.store.getState().selectedNodeId) {
      this.store.setState({ selectedNodeId: null });
    }
    this.store.selectChapter(index);
  }

  _syncDrawerOpenClass() {
    const isOpen = this.drawer.classList.contains('is-open');
    const isCollapsedSheet = this.drawer.classList.contains('is-collapsed-sheet');
    this.rootEl.classList.toggle('has-drawer-open', isOpen && !isCollapsedSheet);
  }

  _renderState(state) {
    if (this.disposed) return;

    const isNewcomer = this._isNewcomer(state);

    // Intro / Dissolution states
    this.rootEl.classList.toggle('has-intro', Boolean(state.introVisible));
    this.introEl.classList.toggle('is-visible', Boolean(state.introVisible));

    const isDissolving =
      state.dissolveState === 'DISSOLVING' || state.dissolveState === 'RESTORING';
    this.rootEl.classList.toggle('is-dissolving', isDissolving);
    this.rootEl.classList.toggle('is-collapsed', state.dissolveState === 'COLLAPSED');

    // Brand subtitle & mode pill
    this.brandDateEl.textContent = isNewcomer ? '// 3 WORLDS' : '// 08.11.1971';
    this.modeToggleBtn.classList.toggle('is-lore', !isNewcomer);
    this.modeTextEl.textContent = isNewcomer ? 'MODE: NO SPOILERS' : 'MODE: FULL LORE';

    // World filters
    if (this._lastModeForFilters !== state.experienceMode) {
      this._lastModeForFilters = state.experienceMode;
      this._renderMotifBadgeContent(state);
    }
    for (const [key, entry] of this.filterButtons.entries()) {
      const meta = WORLDS[key];
      entry.labelSpan.textContent = isNewcomer ? meta.newcomerLabel || meta.label : meta.label;
      entry.btn.classList.toggle('is-active', state.worldFilter === key);
    }

    // Motif toggle & badge
    this.motifLabelEl.textContent = isNewcomer
      ? 'ORIGIN ↔ ECHOES'
      : 'SONJA ↔ JONAS · MAREK ↔ MARTHA';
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
    this.audioLabelEl.textContent = state.audioEnabled ? 'AUDIO: ON' : 'AUDIO: OFF';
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
    if (state.activeChapterIndex !== null && CHAPTERS[state.activeChapterIndex]) {
      const ch = CHAPTERS[state.activeChapterIndex];
      const chTitle = isNewcomer && ch.newcomer ? ch.newcomer.title : ch.title;
      this.tourTitleEl.textContent = chTitle;
      this.tourTagEl.textContent = `STEP ${ch.step} / 05`;
    } else {
      this.tourTitleEl.textContent = isNewcomer
        ? '60-Second Guided Story'
        : 'Guided Narrative Tour';
      this.tourTagEl.textContent = '5 CHAPTERS';
    }

    // Hero CTA
    const pct = Math.round(Math.max(0, Math.min(1, state.dissolveProgress || 0)) * 100);
    if (state.dissolveState === 'DISSOLVING') {
      this.heroBtn.disabled = true;
      this.heroBtn.classList.remove('is-collapsed');
      this.heroLabelEl.textContent = isNewcomer
        ? `UNMAKING THE KNOT (${pct}%)`
        : `INTERVENING · 08.11.1971 (${pct}%)`;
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
      this.heroLabelEl.textContent = isNewcomer
        ? '[ BREAK THE KNOT · 1971 ]'
        : '[ INTERVENE: 08.11.1971 ]';
      this.heroProgressEl.style.width = '0%';
    }

    // Epilogue overlay
    if (this._lastModeForEpilogue !== state.experienceMode) {
      this._lastModeForEpilogue = state.experienceMode;
      this._renderEpilogueContent(state);
    }
    const isCollapsed = state.dissolveState === 'COLLAPSED';
    this.epilogueEl.classList.toggle('is-visible', isCollapsed);
    if (this.survivorChips) {
      for (const [id, chip] of this.survivorChips.entries()) {
        chip.classList.toggle('is-selected', state.selectedNodeId === id);
      }
    }

    // Toast
    if (state.toastMessage) {
      this.toastEl.textContent = state.toastMessage;
      this.toastEl.classList.add('is-visible');
    } else {
      this.toastEl.classList.remove('is-visible');
    }

    // Right Editorial Drawer / Mobile Story Card
    this._renderDrawer(state);
    this._syncDrawerOpenClass();
  }

  _renderDrawer(state) {
    const node = state.selectedNodeId ? NODE_MAP[state.selectedNodeId] : null;
    const chapter =
      state.activeChapterIndex !== null ? CHAPTERS[state.activeChapterIndex] || null : null;
    const isTimeline = Boolean(state.timelineOpen);

    const shouldOpen = Boolean(isTimeline || node || chapter);
    this.drawer.classList.toggle('is-open', shouldOpen);
    this.drawer.classList.toggle('is-story-mode', Boolean(chapter && !node && !isTimeline));

    if (!shouldOpen) {
      this._lastDrawerKey = '';
      this.drawerProgressWrap.style.display = 'none';
      this.drawerFooter.style.display = 'none';
      return;
    }

    const drawerKey = isTimeline
      ? `timeline:${state.experienceMode}:${state.worldFilter}:${state.selectedYear}:${state.activeEventId || ''}:${state.dissolveState}`
      : node
      ? `node:${state.experienceMode}:${node.id}:${state.dissolveState}`
      : `chapter:${state.experienceMode}:${chapter.id}:${state.dissolveState}`;
    if (drawerKey === this._lastDrawerKey) return;
    this._lastDrawerKey = drawerKey;

    this.mobileSheetCollapsed = false;
    this.drawer.classList.remove('is-collapsed-sheet');
    this.drawerBody.innerHTML = '';
    this.drawerFooter.innerHTML = '';

    if (isTimeline) {
      this.drawerProgressWrap.style.display = 'none';
      this.drawerFooter.style.display = 'none';
      this._renderTimelineDrawer(state);
    } else if (node) {
      this.drawerProgressWrap.style.display = 'none';
      this.drawerFooter.style.display = 'none';
      this._renderNodeDrawer(node, state);
    } else if (chapter) {
      this.drawerProgressWrap.style.display = 'grid';
      this.storySegments.forEach((seg, idx) => {
        seg.classList.toggle('is-done', idx < state.activeChapterIndex);
        seg.classList.toggle('is-active', idx === state.activeChapterIndex);
      });
      this._renderChapterDrawer(chapter, state);
    }
  }

  _getWorldToneClass(worldId) {
    if (worldId === 'ADAM') return 'is-gold';
    if (worldId === 'EVA') return 'is-cyan';
    if (worldId === 'LOOPHOLE') return 'is-loophole';
    return '';
  }

  _getWorldLabel(worldId, isNewcomer) {
    const w = WORLDS[worldId];
    if (!w) return worldId;
    return isNewcomer ? w.newcomerLabel || w.label : w.label;
  }

  _createWorldBadge(worldId, isNewcomer) {
    const w = WORLDS[worldId];
    const label = w
      ? isNewcomer
        ? w.newcomerShortLabel || w.shortLabel
        : w.shortLabel
      : worldId;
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
    const isNewcomer = this._isNewcomer(state);
    this.drawerKicker.textContent = isNewcomer
      ? 'TIMELINES · WORLDS · YEARS (NO SPOILERS)'
      : 'TIMELINES · WORLDS · YEARS';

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
        `${filtered.length} EVENT${filtered.length === 1 ? '' : 'S'} · ${this._getWorldLabel(
          state.worldFilter,
          isNewcomer
        )}`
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
      topMeta.appendChild(
        createEl('span', 'event-card__date', isNewcomer ? evt.newcomerDate : evt.date)
      );
      topMeta.appendChild(this._createWorldBadge(evt.world, isNewcomer));
      card.appendChild(topMeta);

      card.appendChild(
        createEl('div', 'event-card__timeline', isNewcomer ? evt.newcomerTimeline : evt.timeline)
      );
      card.appendChild(
        createEl('div', 'event-card__title', isNewcomer ? evt.newcomerTitle : evt.title)
      );
      card.appendChild(
        createEl('p', 'event-card__summary', isNewcomer ? evt.newcomerSummary : evt.summary)
      );

      const footer = createEl('div', 'event-card__footer');
      const nodeLabel = this._getNodeLabel(evt.nodeId, state);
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

  _renderNodeDrawer(node, state) {
    const isNewcomer = this._isNewcomer(state);
    const nc = isNewcomer && node.newcomer ? node.newcomer : null;

    this.drawerKicker.textContent = isNewcomer ? 'CAUSAL NODE · NO SPOILERS' : 'CAUSAL NODE';

    const grid = createEl('div', 'telemetry-grid');

    const worldCell = createEl('div');
    worldCell.appendChild(createEl('span', 'telemetry-label', 'WORLD'));
    worldCell.appendChild(
      createEl(
        'span',
        `telemetry-value ${this._getWorldToneClass(node.world)}`,
        this._getWorldLabel(node.world, isNewcomer)
      )
    );
    grid.appendChild(worldCell);

    const erasCell = createEl('div');
    erasCell.appendChild(createEl('span', 'telemetry-label', 'YEARS / ERAS'));
    erasCell.appendChild(createEl('span', 'telemetry-value', nc ? nc.eras : node.eras));
    grid.appendChild(erasCell);

    const timelineTrack = nc ? nc.timeline : node.timeline;
    if (timelineTrack) {
      const tlCell = createEl('div', 'telemetry-cell--full');
      tlCell.appendChild(createEl('span', 'telemetry-label', 'TIMELINE TRACK'));
      tlCell.appendChild(createEl('span', 'telemetry-value', timelineTrack));
      grid.appendChild(tlCell);
    }

    const statusCell = createEl('div', 'telemetry-cell--full');
    statusCell.appendChild(createEl('span', 'telemetry-label', 'STATUS'));
    const statusTone = node.dissolves ? 'is-gold' : '';
    statusCell.appendChild(
      createEl('span', `telemetry-value ${statusTone}`, nc ? nc.status : node.status)
    );
    grid.appendChild(statusCell);

    this.drawerBody.appendChild(grid);

    this.drawerBody.appendChild(createEl('h2', 'hud-drawer__title', nc ? nc.name : node.name));
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__subtitle', nc ? nc.subtitle : node.subtitle)
    );
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__summary', nc ? nc.summary : node.summary)
    );

    const keyEvents = nc && Array.isArray(nc.keyEvents) ? nc.keyEvents : node.keyEvents;
    if (Array.isArray(keyEvents) && keyEvents.length > 0) {
      this.drawerBody.appendChild(
        createEl('div', 'drawer-section-label', 'TIMELINE EVENTS (WORLD · YEAR)')
      );
      const keyList = createEl('div', 'key-event-list');
      for (const ke of keyEvents) {
        const row = createEl('div', 'key-event-row');
        const head = createEl('div', 'key-event-row__head');
        head.appendChild(createEl('span', 'key-event-row__date', ke.date || ke.year));
        head.appendChild(this._createWorldBadge(ke.world, isNewcomer));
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
        const label = this._getNodeLabel(crumbId, state);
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

    const pulseBtn = createEl('button', 'pulse-btn', '[ TRACE PULSE → 1971 ]');
    pulseBtn.type = 'button';
    pulseBtn.addEventListener('click', () => {
      this.store.emitPulse(node.id);
    });
    this.drawerBody.appendChild(pulseBtn);

    if (isNewcomer) {
      const unlockBtn = createEl(
        'button',
        'unlock-lore-btn',
        'I’VE WATCHED DARK · REVEAL CANON NAMES'
      );
      unlockBtn.type = 'button';
      unlockBtn.addEventListener('click', () => {
        this.store.setExperienceMode('LORE');
      });
      this.drawerBody.appendChild(unlockBtn);
    }
  }

  _renderChapterDrawer(chapter, state) {
    const isNewcomer = this._isNewcomer(state);
    const nc = isNewcomer && chapter.newcomer ? chapter.newcomer : null;

    this.drawerKicker.textContent = isNewcomer
      ? `60-SEC STORY · ${chapter.step} / 05 · NO SPOILERS`
      : `GUIDED TOUR · ${chapter.step} / 05`;

    const grid = createEl('div', 'telemetry-grid');

    const worldCell = createEl('div');
    worldCell.appendChild(createEl('span', 'telemetry-label', 'WORLD'));
    worldCell.appendChild(
      createEl(
        'span',
        `telemetry-value ${this._getWorldToneClass(chapter.world)}`,
        this._getWorldLabel(chapter.world, isNewcomer)
      )
    );
    grid.appendChild(worldCell);

    const years = nc ? nc.years : chapter.years;
    const yearsCell = createEl('div');
    yearsCell.appendChild(createEl('span', 'telemetry-label', 'YEARS'));
    yearsCell.appendChild(
      createEl(
        'span',
        'telemetry-value',
        Array.isArray(years) ? years.join(' · ') : '1971'
      )
    );
    grid.appendChild(yearsCell);

    const timelineLabel = nc ? nc.timeline : chapter.timeline;
    if (timelineLabel) {
      const tlCell = createEl('div', 'telemetry-cell--full');
      tlCell.appendChild(createEl('span', 'telemetry-label', 'TIMELINE'));
      tlCell.appendChild(createEl('span', 'telemetry-value', timelineLabel));
      grid.appendChild(tlCell);
    }

    this.drawerBody.appendChild(grid);
    this.drawerBody.appendChild(
      createEl('h2', 'hud-drawer__title', nc ? nc.title : chapter.title)
    );
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__subtitle', nc ? nc.subtitle : chapter.subtitle)
    );
    this.drawerBody.appendChild(
      createEl('p', 'hud-drawer__summary', nc ? nc.description : chapter.description)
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
        head.appendChild(
          createEl('span', 'key-event-row__date', isNewcomer ? evt.newcomerDate : evt.date)
        );
        head.appendChild(this._createWorldBadge(evt.world, isNewcomer));
        head.appendChild(
          createEl('span', 'key-event-row__tl', isNewcomer ? evt.newcomerTimeline : evt.timeline)
        );
        row.appendChild(head);
        row.appendChild(
          createEl('div', 'key-event-row__label', isNewcomer ? evt.newcomerTitle : evt.title)
        );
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
        const chip = createEl('button', 'featured-chip', this._getNodeLabel(id, state));
        chip.type = 'button';
        chip.addEventListener('click', () => {
          this.store.selectNode(id);
        });
        chips.appendChild(chip);
      }
      this.drawerBody.appendChild(chips);
    }

    if (chapter.primaryNodeId && NODE_MAP[chapter.primaryNodeId]) {
      const pulseBtn = createEl('button', 'pulse-btn', '[ TRACE PULSE → 1971 ]');
      pulseBtn.type = 'button';
      pulseBtn.addEventListener('click', () => {
        this.store.emitPulse(chapter.primaryNodeId);
      });
      this.drawerBody.appendChild(pulseBtn);
    }

    // Sticky Story Footer (mobile-first Next -> Next navigation + Chapter 5 collapse CTA)
    this.drawerFooter.style.display = 'flex';
    const idx = state.activeChapterIndex;
    const isLast = idx >= CHAPTERS.length - 1;

    const prevBtn = createEl('button', 'story-footer-btn is-prev', '← PREV');
    prevBtn.type = 'button';
    prevBtn.disabled = idx === 0;
    prevBtn.addEventListener('click', () => {
      if (idx > 0) this._activateChapter(idx - 1);
    });
    this.drawerFooter.appendChild(prevBtn);

    if (isLast) {
      const collapseLabel = isNewcomer
        ? '✦ BREAK THE KNOT →'
        : '✦ INTERVENE: 08.11.1971 →';
      const breakBtn = createEl('button', 'story-footer-btn is-next is-intervene', collapseLabel);
      breakBtn.type = 'button';
      breakBtn.addEventListener('click', () => {
        this.store.triggerIntervene();
      });
      this.drawerFooter.appendChild(breakBtn);
    } else {
      const nextChapter = CHAPTERS[idx + 1];
      const nextBtn = createEl(
        'button',
        'story-footer-btn is-next',
        nc && nc.ctaLabel ? nc.ctaLabel : `NEXT (${nextChapter.step}/05) →`
      );
      nextBtn.type = 'button';
      nextBtn.addEventListener('click', () => {
        this._activateChapter(idx + 1);
      });
      this.drawerFooter.appendChild(nextBtn);
    }
  }

  /**
   * Renders minimal crisp floating node pins from CausalGraph.getProjectedLabels().
   * Respects Newcomer vs Lore naming so zero spoilers leak in Newcomer mode.
   */
  updateLabels(projectedLabels = []) {
    if (this.disposed) return;

    const state = this.store.getState();
    const { dissolveState, selectedNodeId, experienceMode } = state;
    const isCollapsed = dissolveState === 'COLLAPSED';
    const isNewcomer = experienceMode === 'NEWCOMER';
    const seen = new Set();

    for (const item of projectedLabels) {
      const isRoot = item.id === 'marek_sonja' || item.id === 'tannhaus';
      const shouldShow =
        item.visible &&
        !state.introVisible &&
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

      const labelEl = pin.querySelector('.node-pin__label');
      if (labelEl) {
        const wanted = this._getNodeLabel(item.id, state);
        if (labelEl.textContent !== wanted) {
          labelEl.textContent = wanted;
        }
      }

      const subEl = pin.querySelector('.node-pin__sub');
      if (subEl && item.id === 'marek_sonja') {
        subEl.textContent = isNewcomer ? 'ANCHOR' : 'ROOT';
      }

      pin.style.display = 'inline-flex';
      pin.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -100%)`;

      const isSelected = Boolean(item.isSelected || selectedNodeId === item.id);
      pin.classList.toggle('is-selected', isSelected);
      pin.classList.toggle('is-hovered', Boolean(item.isHovered));
      pin.classList.toggle('is-highlighted', Boolean(item.isHighlighted));
      pin.classList.toggle('is-survivor', Boolean(item.isSurvivor));
      pin.classList.toggle('is-root', isRoot);
      pin.style.zIndex = isSelected ? '15' : item.isHovered ? '14' : '11';
    }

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
      createEl('span', 'node-pin__label', this._getNodeLabel(item.id))
    );

    if (item.id === 'marek_sonja') {
      pill.appendChild(
        createEl('span', 'node-pin__sub', this._isNewcomer() ? 'ANCHOR' : 'ROOT')
      );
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

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener('keydown', this._onKeyDown);
    this.drawer.removeEventListener('touchstart', this._onTouchStart);
    this.drawer.removeEventListener('touchend', this._onTouchEnd);
    if (this._unsubscribe) {
      this._unsubscribe();
      this._unsubscribe = null;
    }
    this.pinMap.clear();
    if (this.uiRoot) this.uiRoot.innerHTML = '';
    if (this.labelRoot) this.labelRoot.innerHTML = '';
  }
}
