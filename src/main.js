import './styles/main.css';

import { store } from './state/store.js';
import { DEFAULT_CAMERA } from './data/coordinates.js';
import { CHAPTERS, NODE_MAP, EVENT_MAP } from './data/canonicalData.js';
import { KnotScene } from './scene/KnotScene.js';
import { CausalGraph } from './graph/CausalGraph.js';
import { EditorialHUD } from './ui/EditorialHUD.js';
import { AudioEngine } from './ui/AudioEngine.js';

const DISSOLVE_DURATION_SEC = 6.0;
const RESTORE_DURATION_SEC = 4.0;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computeNodeCamera(node, dissolveProgress) {
  const useHealed = !node.dissolves && node.healedPos && dissolveProgress > 0.5;
  const pos = useHealed ? node.healedPos : node.knotPos;
  const offset = node.cameraOffset || [0, 2.2, 8.5];
  return {
    camPos: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]],
    target: [pos[0], pos[1], pos[2]]
  };
}

function initApp() {
  const canvasRoot = document.getElementById('canvas-root');
  const labelRoot = document.getElementById('label-root');
  const uiRoot = document.getElementById('ui-root');

  if (!canvasRoot || !labelRoot || !uiRoot) {
    throw new Error('Missing root mount elements (#canvas-root, #label-root, #ui-root).');
  }

  const initialState = store.getState();

  // 1. Mount 3D Triquetra Scene & Dissolution Engine
  const sceneEngine = new KnotScene();
  sceneEngine.mount(canvasRoot, { isTouch: initialState.isTouchDevice });
  store.setState({ particleCount: sceneEngine.getParticleCount() });

  // 2. Mount 15-Node Canonical Causal Graph & Raycaster
  const causalGraph = new CausalGraph(
    sceneEngine.getScene(),
    sceneEngine.getCamera(),
    sceneEngine.getRenderer().domElement,
    store
  );

  // 3. Mount Editorial HUD & Floating Labels
  const hud = new EditorialHUD({
    labelRoot,
    uiRoot,
    store,
    getSceneEngine: () => sceneEngine
  });

  // 4. Lazy Web Audio Procedural Soundscape
  const audio = new AudioEngine();

  // Track dissolution / restore timeline independently for smooth easing
  let rawTransitionT = 0;

  // 5. Subscribe to Store State Changes
  const unsubscribe = store.subscribe((state, prev) => {
    // Audio toggle
    if (state.audioEnabled !== prev.audioEnabled) {
      audio.setEnabled(state.audioEnabled);
    }

    // World Filter
    if (state.worldFilter !== prev.worldFilter) {
      sceneEngine.setWorldFilter(state.worldFilter);
      causalGraph.setWorldFilter(state.worldFilter);
      audio.playChime('filter');
    }

    // Motif Overlay (SONJA <-> JONAS / MAREK <-> MARTHA)
    if (state.motifOverlay !== prev.motifOverlay) {
      sceneEngine.setMotifOverlay(state.motifOverlay);
      causalGraph.setMotifOverlay(state.motifOverlay);
      audio.playChime('motif');
    }

    // Guided Chapter Selection
    if (state.activeChapterIndex !== prev.activeChapterIndex) {
      if (state.activeChapterIndex !== null && CHAPTERS[state.activeChapterIndex]) {
        const chapter = CHAPTERS[state.activeChapterIndex];
        causalGraph.highlightChapterNodes(chapter.focusNodes || []);
        sceneEngine.flyTo(chapter.camera.position, chapter.camera.target, 1.35);

        if (typeof chapter.activateMotif === 'boolean' && state.motifOverlay !== chapter.activateMotif) {
          store.setState({ motifOverlay: chapter.activateMotif });
        }

        if (chapter.primaryNodeId) {
          causalGraph.selectNode(chapter.primaryNodeId);
          causalGraph.triggerCausalPulse(chapter.primaryNodeId);
        }
        audio.playChime('chapter');
      } else {
        causalGraph.highlightChapterNodes([]);
      }
    }

    // Interactive Node Selection
    if (state.selectedNodeId !== prev.selectedNodeId) {
      causalGraph.selectNode(state.selectedNodeId);
      if (state.selectedNodeId && NODE_MAP[state.selectedNodeId]) {
        const node = NODE_MAP[state.selectedNodeId];
        const { camPos, target } = computeNodeCamera(node, state.dissolveProgress);
        sceneEngine.flyTo(camPos, target, 1.25);
        audio.playChime('node');
      }
    }

    // Timeline Event Selection (keeps timeline drawer open while focusing 3D anchor + pulse)
    if (state.activeEventId !== prev.activeEventId && state.activeEventId) {
      const evt = EVENT_MAP[state.activeEventId];
      if (evt && evt.nodeId && NODE_MAP[evt.nodeId]) {
        const node = NODE_MAP[evt.nodeId];
        causalGraph.selectNode(evt.nodeId);
        const { camPos, target } = computeNodeCamera(node, state.dissolveProgress);
        sceneEngine.flyTo(camPos, target, 1.25);
        audio.playChime('node');
      }
    }

    // Causal Light Pulse Request
    if (state.pulseRequest && state.pulseRequest.seq !== prev.pulseRequest?.seq) {
      if (state.pulseRequest.nodeId) {
        causalGraph.triggerCausalPulse(state.pulseRequest.nodeId);
      }
    }

    // Reset View Request
    if (state.resetSeq !== prev.resetSeq) {
      if (state.dissolveState === 'COLLAPSED') {
        sceneEngine.flyTo([0, 3.2, 22.0], [0, 0.2, 0], 1.35);
      } else {
        sceneEngine.resetView();
      }
    }

    // Intervene / Collapse / Restore Transitions
    if (state.dissolveState !== prev.dissolveState) {
      if (state.dissolveState === 'DISSOLVING') {
        rawTransitionT = state.dissolveProgress;
        sceneEngine.flyTo([-1.6, 2.4, 15.5], [0.5, 0.9, 0], 2.2);
        causalGraph.triggerCausalPulse('jonas');
        causalGraph.triggerCausalPulse('martha');
        audio.playDissolve();
      } else if (state.dissolveState === 'RESTORING') {
        rawTransitionT = 1.0 - state.dissolveProgress;
        sceneEngine.flyTo(DEFAULT_CAMERA.position, DEFAULT_CAMERA.target, 1.8);
        audio.playRestore();
      } else if (state.dissolveState === 'COLLAPSED') {
        sceneEngine.flyTo([0, 2.8, 20.5], [0, 0.2, 0], 1.8);
      }
    }
  });

  // 6. Main 60 FPS Render Loop
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function frame(now) {
    rafId = requestAnimationFrame(frame);

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    const currentState = store.getState();

    // Advance dissolution or restoration timeline
    if (currentState.dissolveState === 'DISSOLVING') {
      rawTransitionT = Math.min(1, rawTransitionT + dt / DISSOLVE_DURATION_SEC);
      const eased = easeInOutCubic(rawTransitionT);
      sceneEngine.setDissolve(eased);
      causalGraph.setDissolve(eased);

      if (rawTransitionT >= 1) {
        store.setState({
          dissolveProgress: 1.0,
          dissolveState: 'COLLAPSED',
          selectedNodeId: null
        });
      } else {
        store.setState({ dissolveProgress: eased });
      }
    } else if (currentState.dissolveState === 'RESTORING') {
      rawTransitionT = Math.min(1, rawTransitionT + dt / RESTORE_DURATION_SEC);
      const eased = 1.0 - easeInOutCubic(rawTransitionT);
      sceneEngine.setDissolve(eased);
      causalGraph.setDissolve(eased);

      if (rawTransitionT >= 1) {
        store.setState({
          dissolveProgress: 0.0,
          dissolveState: 'KNOT',
          motifOverlay: false
        });
      } else {
        store.setState({ dissolveProgress: eased });
      }
    }

    causalGraph.update(dt, elapsed);
    sceneEngine.update(dt, elapsed);

    const width = canvasRoot.clientWidth || window.innerWidth;
    const height = canvasRoot.clientHeight || window.innerHeight;
    const labels = causalGraph.getProjectedLabels(sceneEngine.getCamera(), width, height);
    hud.updateLabels(labels);
  }

  rafId = requestAnimationFrame(frame);

  // If deep-linked via URL (?chapter= or ?node=), trigger initial camera flight
  if (initialState.selectedNodeId && NODE_MAP[initialState.selectedNodeId]) {
    const node = NODE_MAP[initialState.selectedNodeId];
    causalGraph.selectNode(node.id);
    const { camPos, target } = computeNodeCamera(node, initialState.dissolveProgress);
    sceneEngine.flyTo(camPos, target, 1.25);
  } else if (
    initialState.activeChapterIndex !== null &&
    CHAPTERS[initialState.activeChapterIndex]
  ) {
    const ch = CHAPTERS[initialState.activeChapterIndex];
    causalGraph.highlightChapterNodes(ch.focusNodes || []);
    sceneEngine.flyTo(ch.camera.position, ch.camera.target, 1.35);
    if (ch.primaryNodeId) {
      causalGraph.selectNode(ch.primaryNodeId);
    }
  }

  // Cleanup on unload
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    unsubscribe();
    hud.dispose();
    causalGraph.dispose();
    sceneEngine.dispose();
    audio.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp, { once: true });
} else {
  initApp();
}
