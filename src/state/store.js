const isTouch =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

function getInitialUrlParams() {
  if (typeof window === 'undefined') {
    return { mode: 'NEWCOMER', hasDeepLink: false, chapter: null, node: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawMode = (params.get('mode') || '').toLowerCase();
  const mode = rawMode === 'lore' ? 'LORE' : 'NEWCOMER';
  const rawChapter = params.get('chapter');
  const parsedChapter = rawChapter !== null ? Number.parseInt(rawChapter, 10) : NaN;
  const chapter = Number.isFinite(parsedChapter) && parsedChapter >= 0 && parsedChapter <= 4 ? parsedChapter : null;
  const node = params.get('node') || null;
  const hasDeepLink = rawMode === 'lore' || rawMode === 'newcomer' || chapter !== null || node !== null;
  return { mode, hasDeepLink, chapter, node };
}

const initialUrl = getInitialUrlParams();

const initialState = {
  experienceMode: initialUrl.mode, // 'NEWCOMER' | 'LORE'
  introVisible: !initialUrl.hasDeepLink,
  toastMessage: null,
  worldFilter: 'ALL', // 'ALL' | 'ADAM' | 'EVA' | 'ORIGIN' | 'LOOPHOLE'
  selectedNodeId: initialUrl.node,
  hoveredNodeId: null,
  activeChapterIndex: initialUrl.node ? null : initialUrl.chapter, // null or 0..4
  timelineOpen: false,
  selectedYear: 'ALL',
  activeEventId: null,
  motifOverlay: false,
  dissolveState: 'KNOT', // 'KNOT' | 'DISSOLVING' | 'COLLAPSED' | 'RESTORING'
  dissolveProgress: 0.0,
  audioEnabled: false,
  isTouchDevice: isTouch,
  particleCount: 0,
  pulseRequest: { nodeId: null, seq: 0 },
  resetSeq: 0
};

let state = { ...initialState };
const listeners = new Set();
let toastTimer = null;

function syncUrlParams() {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', state.experienceMode === 'LORE' ? 'lore' : 'newcomer');
    if (state.activeChapterIndex !== null) {
      url.searchParams.set('chapter', String(state.activeChapterIndex));
    } else {
      url.searchParams.delete('chapter');
    }
    if (state.selectedNodeId) {
      url.searchParams.set('node', state.selectedNodeId);
    } else {
      url.searchParams.delete('node');
    }
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history restrictions in sandboxed origins
  }
}

export const store = {
  getState() {
    return state;
  },

  setState(patch) {
    const prev = state;
    state = { ...state, ...patch };
    for (const fn of listeners) {
      fn(state, prev);
    }
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  setExperienceMode(mode) {
    const next = mode === 'LORE' ? 'LORE' : 'NEWCOMER';
    if (state.experienceMode === next) return;
    this.setState({ experienceMode: next });
    syncUrlParams();
    this.showToast(
      next === 'LORE'
        ? 'FULL LORE UNLOCKED · CANON NAMES & DATES'
        : 'NO-SPOILER MODE · MYSTERY NARRATIVE'
    );
  },

  startExperience(mode, { openTour = true } = {}) {
    const nextMode = mode === 'LORE' ? 'LORE' : 'NEWCOMER';
    this.setState({
      experienceMode: nextMode,
      introVisible: false,
      activeChapterIndex: openTour ? 0 : null,
      selectedNodeId: null,
      timelineOpen: false
    });
    syncUrlParams();
  },

  dismissIntro() {
    if (!state.introVisible) return;
    this.setState({ introVisible: false });
    syncUrlParams();
  },

  showToast(message) {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    this.setState({ toastMessage: message });
    if (message) {
      toastTimer = setTimeout(() => {
        toastTimer = null;
        this.setState({ toastMessage: null });
      }, 2600);
    }
  },

  setWorldFilter(filter) {
    this.setState({ worldFilter: filter });
  },

  selectNode(id) {
    this.setState({
      selectedNodeId: id,
      introVisible: false,
      timelineOpen: false,
      activeEventId: null,
      pulseRequest: id
        ? { nodeId: id, seq: state.pulseRequest.seq + 1 }
        : state.pulseRequest
    });
    syncUrlParams();
  },

  setHoveredNode(id) {
    if (state.hoveredNodeId === id) return;
    this.setState({ hoveredNodeId: id });
  },

  selectChapter(index) {
    this.setState({
      activeChapterIndex: index,
      introVisible: false,
      timelineOpen: false,
      activeEventId: null
    });
    syncUrlParams();
  },

  toggleTimeline() {
    const nextOpen = !state.timelineOpen;
    this.setState({
      timelineOpen: nextOpen,
      introVisible: false,
      selectedNodeId: nextOpen ? null : state.selectedNodeId,
      activeChapterIndex: nextOpen ? null : state.activeChapterIndex
    });
  },

  closeTimeline() {
    this.setState({
      timelineOpen: false,
      activeEventId: null
    });
  },

  setSelectedYear(year) {
    this.setState({ selectedYear: year || 'ALL' });
  },

  selectEvent(event) {
    if (!event) return;
    this.setState({
      activeEventId: event.id,
      pulseRequest: event.nodeId
        ? { nodeId: event.nodeId, seq: state.pulseRequest.seq + 1 }
        : state.pulseRequest
    });
  },

  clearSelection() {
    this.setState({
      selectedNodeId: null,
      activeChapterIndex: null,
      timelineOpen: false,
      activeEventId: null
    });
    syncUrlParams();
  },

  toggleMotif() {
    this.setState({ motifOverlay: !state.motifOverlay });
  },

  toggleAudio() {
    this.setState({ audioEnabled: !state.audioEnabled });
  },

  triggerIntervene() {
    if (state.dissolveState === 'DISSOLVING' || state.dissolveState === 'COLLAPSED') {
      return;
    }
    this.setState({
      dissolveState: 'DISSOLVING',
      introVisible: false,
      activeChapterIndex: null,
      selectedNodeId: null,
      timelineOpen: false,
      activeEventId: null,
      motifOverlay: true
    });
  },

  triggerRestore() {
    if (state.dissolveState === 'RESTORING' || state.dissolveState === 'KNOT') {
      return;
    }
    this.setState({
      dissolveState: 'RESTORING',
      selectedNodeId: null,
      activeChapterIndex: null,
      timelineOpen: false,
      activeEventId: null
    });
  },

  emitPulse(nodeId) {
    if (!nodeId) return;
    this.setState({
      pulseRequest: { nodeId, seq: state.pulseRequest.seq + 1 }
    });
  },

  requestResetView() {
    this.setState({
      resetSeq: state.resetSeq + 1
    });
  }
};
