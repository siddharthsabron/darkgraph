const isTouch =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

const initialState = {
  worldFilter: 'ALL', // 'ALL' | 'ADAM' | 'EVA' | 'ORIGIN' | 'LOOPHOLE'
  selectedNodeId: null,
  hoveredNodeId: null,
  activeChapterIndex: null, // null or 0..4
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

  setWorldFilter(filter) {
    this.setState({ worldFilter: filter });
  },

  selectNode(id) {
    this.setState({
      selectedNodeId: id,
      timelineOpen: false,
      activeEventId: null,
      pulseRequest: id
        ? { nodeId: id, seq: state.pulseRequest.seq + 1 }
        : state.pulseRequest
    });
  },

  setHoveredNode(id) {
    if (state.hoveredNodeId === id) return;
    this.setState({ hoveredNodeId: id });
  },

  selectChapter(index) {
    this.setState({
      activeChapterIndex: index,
      timelineOpen: false,
      activeEventId: null
    });
  },

  toggleTimeline() {
    const nextOpen = !state.timelineOpen;
    this.setState({
      timelineOpen: nextOpen,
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
      activeChapterIndex: null,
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
