import * as THREE from 'three';
import { COLORS } from '../data/coordinates.js';
import { NODES, NODE_MAP } from '../data/canonicalData.js';

const CLICK_DRAG_THRESHOLD_PX = 6;
const SPARKS_PER_DISSOLVE_NODE = 26;
const PULSE_TRAIL_COUNT = 18;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createRadialGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.22, 'rgba(255, 255, 255, 0.78)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function getWorldColorHex(world) {
  switch (world) {
    case 'ADAM':
      return COLORS.ADAM;
    case 'EVA':
      return COLORS.EVA;
    case 'LOOPHOLE':
      return COLORS.LOOPHOLE;
    case 'ORIGIN':
    default:
      return COLORS.ORIGIN;
  }
}

function matchesWorldFilter(node, filter) {
  if (!filter || filter === 'ALL') return true;
  if (node.world === filter) return true;
  if (Array.isArray(node.worlds) && node.worlds.includes(filter)) return true;
  return false;
}

function disposeObjectTree(obj) {
  obj.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}

export class CausalGraph {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.Camera} camera
   * @param {HTMLElement} domElement
   * @param {object} store
   */
  constructor(scene, camera, domElement, store) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.store = store;

    this.root = new THREE.Group();
    this.root.name = 'CausalGraphRoot';
    this.scene.add(this.root);

    this.nodesGroup = new THREE.Group();
    this.edgesGroup = new THREE.Group();
    this.motifGroup = new THREE.Group();
    this.pulseGroup = new THREE.Group();
    this.sparkGroup = new THREE.Group();

    this.root.add(this.edgesGroup);
    this.root.add(this.motifGroup);
    this.root.add(this.nodesGroup);
    this.root.add(this.sparkGroup);
    this.root.add(this.pulseGroup);

    this.glowTexture = createRadialGlowTexture();
    this.emberColor = new THREE.Color(COLORS.EMBER);
    this.goldColor = new THREE.Color(COLORS.ADAM);
    this.cyanColor = new THREE.Color(COLORS.EVA);
    this.originColor = new THREE.Color(COLORS.ORIGIN);

    this.dissolve = 0;
    this.worldFilter = 'ALL';
    this.selectedNodeId = null;
    this.hoveredNodeId = null;
    this.highlightedNodeIds = new Set();
    this.motifEnabled = false;

    this.nodeEntries = new Map();
    this.hitMeshes = [];
    this.activePulses = [];
    this.activeShockwaves = [];
    this.motifArcs = [];
    this.edgeAnimatedMaterials = [];

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this._projVec = new THREE.Vector3();
    this._tmpVecA = new THREE.Vector3();
    this._tmpVecB = new THREE.Vector3();
    this._tmpColor = new THREE.Color();

    this._pointerDown = null;

    this._buildNodes();
    this._buildDissolveSparks();
    this._bindEvents();
  }

  _buildNodes() {
    const hitGeo = new THREE.SphereGeometry(0.8, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false
    });
    this._sharedHitGeo = hitGeo;
    this._sharedHitMat = hitMat;

    const bootstrapOrRootIds = new Set([
      'marek_sonja',
      'tannhaus',
      'jonas',
      'martha',
      'unknown',
      'charlotte_elisabeth',
      'claudia'
    ]);

    for (const node of NODES) {
      const isRoot = node.id === 'marek_sonja' || node.id === 'tannhaus';
      const baseRadius = isRoot ? 0.24 : node.dissolves ? 0.185 : 0.165;
      const baseColorHex = getWorldColorHex(node.world);
      const baseColor = new THREE.Color(baseColorHex);

      const group = new THREE.Group();
      const knotVec = new THREE.Vector3(...node.knotPos);
      const healedVec = node.healedPos ? new THREE.Vector3(...node.healedPos) : null;
      const currentPos = knotVec.clone();
      group.position.copy(currentPos);

      // Faceted core geometry
      const coreGeo =
        node.id === 'claudia'
          ? new THREE.IcosahedronGeometry(baseRadius * 1.05, 0)
          : new THREE.OctahedronGeometry(baseRadius, 0);
      const coreMat = new THREE.MeshBasicMaterial({
        color: baseColor.clone(),
        transparent: true,
        opacity: 0.92
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      group.add(coreMesh);

      // Crisp facet edges
      const edgeGeo = new THREE.EdgesGeometry(coreGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42
      });
      const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
      coreMesh.add(edgeLines);

      // Radial glow sprite
      const spriteMat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: baseColor.clone(),
        transparent: true,
        opacity: isRoot ? 0.85 : 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glowSprite = new THREE.Sprite(spriteMat);
      const baseGlowScale = isRoot ? 1.55 : 1.15;
      glowSprite.scale.set(baseGlowScale, baseGlowScale, 1);
      group.add(glowSprite);

      // Subtle orbital ring for root & bootstrap nodes
      let ringMesh = null;
      let ringMat = null;
      if (bootstrapOrRootIds.has(node.id)) {
        const ringRadius = isRoot ? 0.4 : 0.32;
        const ringGeo = new THREE.TorusGeometry(ringRadius, 0.014, 8, 44);
        ringMat = new THREE.MeshBasicMaterial({
          color: baseColor.clone(),
          transparent: true,
          opacity: isRoot ? 0.62 : 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI * 0.36;
        ringMesh.rotation.y = (NODES.indexOf(node) * 0.7) % Math.PI;
        group.add(ringMesh);
      }

      // Invisible hit sphere (radius 0.8) for responsive desktop & touch raycasting
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.nodeId = node.id;
      group.add(hitMesh);

      this.nodesGroup.add(group);
      this.hitMeshes.push(hitMesh);

      this.nodeEntries.set(node.id, {
        node,
        group,
        coreMesh,
        coreMat,
        edgeMat,
        glowSprite,
        spriteMat,
        ringMesh,
        ringMat,
        hitMesh,
        baseColor,
        baseGlowScale,
        knotVec,
        healedVec,
        currentPos,
        phase: NODES.indexOf(node) * 0.63,
        currentScale: 1,
        currentAlpha: 1
      });
    }
  }

  _buildDissolveSparks() {
    const dissolvingEntries = Array.from(this.nodeEntries.values()).filter((e) => e.node.dissolves);
    const total = dissolvingEntries.length * SPARKS_PER_DISSOLVE_NODE;
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);

    this._sparkMeta = [];
    let idx = 0;

    for (const entry of dissolvingEntries) {
      for (let i = 0; i < SPARKS_PER_DISSOLVE_NODE; i++) {
        const angle = (i / SPARKS_PER_DISSOLVE_NODE) * Math.PI * 2 + entry.phase;
        const r = 0.14 + ((i * 17) % 10) * 0.032;
        const speed = 0.65 + ((i * 13) % 7) * 0.14;
        const delay = ((i * 29) % SPARKS_PER_DISSOLVE_NODE) / SPARKS_PER_DISSOLVE_NODE * 0.35;

        this._sparkMeta.push({
          entry,
          angle,
          radius: r,
          speed,
          delay,
          driftX: Math.cos(angle),
          driftZ: Math.sin(angle)
        });

        positions[idx * 3] = entry.knotVec.x;
        positions[idx * 3 + 1] = entry.knotVec.y;
        positions[idx * 3 + 2] = entry.knotVec.z;

        colors[idx * 3] = this.emberColor.r;
        colors[idx * 3 + 1] = this.emberColor.g;
        colors[idx * 3 + 2] = this.emberColor.b;
        idx++;
      }
    }

    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sparkGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const sparkMat = new THREE.PointsMaterial({
      map: this.glowTexture,
      size: 0.26,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    this.dissolveSparks = new THREE.Points(sparkGeo, sparkMat);
    this.dissolveSparks.visible = false;
    this.dissolveSparks.frustumCulled = false;
    this.sparkGroup.add(this.dissolveSparks);
  }

  _bindEvents() {
    this._onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      this._pointerDown = {
        x: e.clientX,
        y: e.clientY,
        pointerId: e.pointerId
      };
    };

    this._onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const hitId = this._raycastNodeId(e.clientX, e.clientY);
      this.domElement.style.cursor = hitId ? 'pointer' : '';
      if (this.hoveredNodeId !== hitId) {
        this.hoveredNodeId = hitId;
        this.store.setHoveredNode(hitId);
      }
    };

    this._onPointerUp = (e) => {
      if (!this._pointerDown) return;
      const dist = Math.hypot(e.clientX - this._pointerDown.x, e.clientY - this._pointerDown.y);
      this._pointerDown = null;
      if (dist >= CLICK_DRAG_THRESHOLD_PX) return;

      const hitId = this._raycastNodeId(e.clientX, e.clientY);
      if (hitId) {
        this.store.selectNode(hitId);
      }
    };

    this._onPointerLeave = () => {
      this._pointerDown = null;
      this.domElement.style.cursor = '';
      if (this.hoveredNodeId !== null) {
        this.hoveredNodeId = null;
        this.store.setHoveredNode(null);
      }
    };

    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    this.domElement.addEventListener('pointermove', this._onPointerMove);
    this.domElement.addEventListener('pointerup', this._onPointerUp);
    this.domElement.addEventListener('pointerleave', this._onPointerLeave);
  }

  _raycastNodeId(clientX, clientY) {
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const activeHits = this.hitMeshes.filter((m) => m.visible);
    const intersects = this.raycaster.intersectObjects(activeHits, false);
    if (intersects.length === 0) return null;
    return intersects[0].object.userData.nodeId || null;
  }

  _getNodeWorldPosition(id, out = new THREE.Vector3()) {
    const entry = this.nodeEntries.get(id);
    if (!entry) return out.set(0, 0, 0);
    return out.copy(entry.currentPos);
  }

  setDissolve(val) {
    const clamped = Math.max(0, Math.min(1, Number(val) || 0));
    this.dissolve = clamped;

    const healT = smoothstep(0, 1, clamped);

    for (const entry of this.nodeEntries.values()) {
      const { node, knotVec, healedVec, currentPos, hitMesh, group } = entry;

      if (node.dissolves) {
        hitMesh.visible = clamped <= 0.5;
        // Subtle upward lift as knot-born nodes unmake into golden embers
        currentPos.copy(knotVec);
        currentPos.y += clamped * 0.95;
      } else {
        hitMesh.visible = true;
        if (healedVec) {
          currentPos.lerpVectors(knotVec, healedVec, healT);
        } else {
          currentPos.copy(knotVec);
        }
      }
      group.position.copy(currentPos);
    }

    // Re-sync motif arcs if active so endpoints remain anchored during dissolve
    if (this.motifEnabled) {
      this._rebuildMotifArcs();
    }
    if (this.selectedNodeId) {
      this._rebuildSelectedEdges();
    }
  }

  setWorldFilter(filter) {
    this.worldFilter = filter || 'ALL';
  }

  setMotifOverlay(enabled) {
    const next = Boolean(enabled);
    if (this.motifEnabled === next && this.motifArcs.length > 0) return;
    this.motifEnabled = next;
    this._rebuildMotifArcs();
  }

  _clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObjectTree(child);
    }
  }

  _rebuildMotifArcs() {
    this._clearGroup(this.motifGroup);
    this.motifArcs = [];

    if (!this.motifEnabled) return;

    const fade = 1 - smoothstep(0.55, 0.98, this.dissolve);
    if (fade <= 0.01) return;

    const pairs = [
      { fromId: 'jonas', toId: 'marek_sonja', color: this.goldColor, archOffset: new THREE.Vector3(-1.4, 2.2, 0.8) },
      { fromId: 'martha', toId: 'marek_sonja', color: this.cyanColor, archOffset: new THREE.Vector3(1.4, 2.2, -0.8) }
    ];

    for (const pair of pairs) {
      const start = this._getNodeWorldPosition(pair.fromId, new THREE.Vector3());
      const end = this._getNodeWorldPosition(pair.toId, new THREE.Vector3());
      const mid1 = start.clone().lerp(end, 0.35).add(pair.archOffset.clone().multiplyScalar(0.65));
      const mid2 = start.clone().lerp(end, 0.72).add(pair.archOffset.clone().multiplyScalar(0.28));

      const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, end]);

      const coreGeo = new THREE.TubeGeometry(curve, 64, 0.028, 8, false);
      const coreMat = new THREE.MeshBasicMaterial({
        color: pair.color,
        transparent: true,
        opacity: 0.78 * fade,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const coreTube = new THREE.Mesh(coreGeo, coreMat);
      this.motifGroup.add(coreTube);

      const haloGeo = new THREE.TubeGeometry(curve, 64, 0.075, 8, false);
      const haloMat = new THREE.MeshBasicMaterial({
        color: pair.color,
        transparent: true,
        opacity: 0.24 * fade,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const haloTube = new THREE.Mesh(haloGeo, haloMat);
      this.motifGroup.add(haloTube);

      // Shimmering beads flowing from Jonas/Martha down to Marek & Sonja
      const beadCount = 14;
      const beadPositions = new Float32Array(beadCount * 3);
      const beadGeo = new THREE.BufferGeometry();
      beadGeo.setAttribute('position', new THREE.BufferAttribute(beadPositions, 3));
      const beadMat = new THREE.PointsMaterial({
        map: this.glowTexture,
        color: pair.color,
        size: 0.32,
        transparent: true,
        opacity: 0.9 * fade,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const beads = new THREE.Points(beadGeo, beadMat);
      this.motifGroup.add(beads);

      this.motifArcs.push({
        curve,
        coreMat,
        haloMat,
        beadGeo,
        beadMat,
        beadCount,
        baseFade: fade
      });
    }
  }

  selectNode(nodeId) {
    this.selectedNodeId = nodeId || null;
    this._rebuildSelectedEdges();
  }

  _rebuildSelectedEdges() {
    this._clearGroup(this.edgesGroup);
    this.edgeAnimatedMaterials = [];

    if (!this.selectedNodeId) return;
    const node = NODE_MAP[this.selectedNodeId];
    if (!node) return;

    const dissolveFade = node.dissolves
      ? 1 - smoothstep(0.1, 0.75, this.dissolve)
      : 1 - smoothstep(0.25, 0.9, this.dissolve) * 0.55;
    if (dissolveFade <= 0.02) return;

    const sourcePos = this._getNodeWorldPosition(node.id, new THREE.Vector3());
    const nodeColor = new THREE.Color(getWorldColorHex(node.world));

    // 1. Direct causal edges & closed-loop bootstrap ribbons
    for (let i = 0; i < node.edges.length; i++) {
      const edge = node.edges[i];
      const targetNode = NODE_MAP[edge.target];
      if (!targetNode) continue;
      const targetPos = this._getNodeWorldPosition(edge.target, new THREE.Vector3());

      if (edge.isBootstrap) {
        if (edge.target === node.id) {
          // Self-referencing closed bootstrap infinity ribbon (e.g. Charlotte <-> Elisabeth)
          const loopPts = [];
          const steps = 40;
          for (let s = 0; s < steps; s++) {
            const a = (s / steps) * Math.PI * 2;
            const lx = Math.sin(a) * 0.85;
            const ly = Math.sin(a * 2) * 0.34;
            const lz = Math.cos(a) * 0.65;
            loopPts.push(new THREE.Vector3(sourcePos.x + lx, sourcePos.y + ly, sourcePos.z + lz));
          }
          const loopCurve = new THREE.CatmullRomCurve3(loopPts, true);
          const tubeGeo = new THREE.TubeGeometry(loopCurve, 72, 0.03, 8, true);
          const tubeMat = new THREE.MeshBasicMaterial({
            color: nodeColor,
            transparent: true,
            opacity: 0.78 * dissolveFade,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          this.edgesGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
          this.edgeAnimatedMaterials.push({ mat: tubeMat, baseOpacity: 0.78 * dissolveFade, phase: i * 0.9 });
        } else {
          // Bidirectional closed bootstrap ribbon between two nodes
          const dir = targetPos.clone().sub(sourcePos);
          const dist = dir.length() || 1;
          const up = new THREE.Vector3(0, 1, 0);
          const side = new THREE.Vector3().crossVectors(dir, up).normalize();
          if (side.lengthSq() < 0.01) side.set(1, 0, 0);
          const bow = Math.min(1.6, Math.max(0.55, dist * 0.16));

          const midFwd = sourcePos.clone().lerp(targetPos, 0.5).addScaledVector(up, bow * 0.75).addScaledVector(side, bow * 0.55);
          const midRev = sourcePos.clone().lerp(targetPos, 0.5).addScaledVector(up, -bow * 0.45).addScaledVector(side, -bow * 0.55);

          const closedCurve = new THREE.CatmullRomCurve3(
            [sourcePos.clone(), midFwd, targetPos.clone(), midRev],
            true
          );
          const ribbonGeo = new THREE.TubeGeometry(closedCurve, 72, 0.022, 8, true);
          const ribbonMat = new THREE.MeshBasicMaterial({
            color: nodeColor,
            transparent: true,
            opacity: 0.65 * dissolveFade,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          this.edgesGroup.add(new THREE.Mesh(ribbonGeo, ribbonMat));
          this.edgeAnimatedMaterials.push({ mat: ribbonMat, baseOpacity: 0.65 * dissolveFade, phase: i * 0.8 });
        }
      } else {
        // Curved single causal arc
        const mid = sourcePos.clone().lerp(targetPos, 0.5);
        const dist = sourcePos.distanceTo(targetPos);
        mid.y += Math.min(2.0, Math.max(0.45, dist * 0.18));
        mid.z += (i % 2 === 0 ? 1 : -1) * Math.min(0.8, dist * 0.06);

        const curve = new THREE.CatmullRomCurve3([sourcePos.clone(), mid, targetPos.clone()]);
        const arcGeo = new THREE.TubeGeometry(curve, 44, 0.018, 8, false);
        const arcMat = new THREE.MeshBasicMaterial({
          color: nodeColor,
          transparent: true,
          opacity: 0.46 * dissolveFade,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        this.edgesGroup.add(new THREE.Mesh(arcGeo, arcMat));
        this.edgeAnimatedMaterials.push({ mat: arcMat, baseOpacity: 0.46 * dissolveFade, phase: i * 0.5 });
      }
    }

    // 2. Full causal chain back to 08.11.1971 (marek_sonja)
    const chain = node.chainTo1971 || [];
    if (chain.length >= 2) {
      const chainPoints = this._buildChainPoints(chain);
      const chainCurve = new THREE.CatmullRomCurve3(chainPoints);
      const chainGeo = new THREE.TubeGeometry(chainCurve, Math.max(48, chain.length * 24), 0.026, 8, false);
      const chainMat = new THREE.MeshBasicMaterial({
        color: this.emberColor,
        transparent: true,
        opacity: 0.68 * dissolveFade,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.edgesGroup.add(new THREE.Mesh(chainGeo, chainMat));
      this.edgeAnimatedMaterials.push({ mat: chainMat, baseOpacity: 0.68 * dissolveFade, phase: 2.1 });
    }
  }

  _buildChainPoints(chain) {
    const pts = [];
    for (let i = 0; i < chain.length; i++) {
      const p = this._getNodeWorldPosition(chain[i], new THREE.Vector3());
      if (i > 0) {
        const prev = pts[pts.length - 1];
        const mid = prev.clone().lerp(p, 0.5);
        mid.y += Math.min(1.1, prev.distanceTo(p) * 0.14);
        pts.push(mid);
      }
      pts.push(p);
    }
    return pts;
  }

  highlightChapterNodes(nodeIds) {
    this.highlightedNodeIds = new Set(Array.isArray(nodeIds) ? nodeIds : []);
  }

  triggerCausalPulse(nodeId) {
    const node = NODE_MAP[nodeId];
    if (!node) return;

    const chain = node.chainTo1971 && node.chainTo1971.length > 0 ? node.chainTo1971 : [nodeId, 'marek_sonja'];

    if (chain.length <= 1) {
      // Already at Marek & Sonja (08.11.1971) — emit immediate bridge shockwave
      this._spawnShockwave(new THREE.Vector3(0, 0.08, 0), new THREE.Color(COLORS.ORIGIN));
      return;
    }

    const points = this._buildChainPoints(chain);
    const curve = new THREE.CatmullRomCurve3(points);
    const pulseColor = new THREE.Color(node.dissolves ? COLORS.EMBER : COLORS.ORIGIN);

    // Bright comet head
    const headMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const headSprite = new THREE.Sprite(headMat);
    headSprite.scale.set(0.95, 0.95, 1);
    headSprite.position.copy(points[0]);
    this.pulseGroup.add(headSprite);

    const innerGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const innerMat = new THREE.MeshBasicMaterial({
      color: pulseColor,
      transparent: true,
      opacity: 1.0
    });
    const innerSphere = new THREE.Mesh(innerGeo, innerMat);
    innerSphere.position.copy(points[0]);
    this.pulseGroup.add(innerSphere);

    // Trailing sparks
    const trailPos = new Float32Array(PULSE_TRAIL_COUNT * 3);
    const trailCol = new Float32Array(PULSE_TRAIL_COUNT * 3);
    for (let i = 0; i < PULSE_TRAIL_COUNT; i++) {
      trailPos[i * 3] = points[0].x;
      trailPos[i * 3 + 1] = points[0].y;
      trailPos[i * 3 + 2] = points[0].z;
      const fade = 1 - i / PULSE_TRAIL_COUNT;
      trailCol[i * 3] = pulseColor.r * fade;
      trailCol[i * 3 + 1] = pulseColor.g * fade;
      trailCol[i * 3 + 2] = pulseColor.b * fade;
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    const trailMat = new THREE.PointsMaterial({
      map: this.glowTexture,
      size: 0.34,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const trailPoints = new THREE.Points(trailGeo, trailMat);
    this.pulseGroup.add(trailPoints);

    const duration = Math.min(1.65, 0.85 + (chain.length - 1) * 0.2);

    this.activePulses.push({
      curve,
      headSprite,
      headMat,
      innerSphere,
      innerGeo,
      innerMat,
      trailPoints,
      trailGeo,
      trailMat,
      pulseColor,
      progress: 0,
      duration
    });
  }

  _spawnShockwave(origin, color) {
    const createRing = (delay, maxScale, startOpacity) => {
      const geo = new THREE.RingGeometry(0.16, 0.3, 48);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        color: color.clone(),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      this.pulseGroup.add(mesh);

      this.activeShockwaves.push({
        mesh,
        geo,
        mat,
        age: -delay,
        duration: 1.15,
        maxScale,
        startOpacity
      });
    };

    createRing(0, 12.0, 0.95);
    createRing(0.14, 8.5, 0.65);
  }

  update(dt, elapsed) {
    const safeDt = Math.min(dt || 0.016, 0.1);
    const t = elapsed || 0;
    const isCollapsedOrDissolving = this.dissolve > 0.01;
    const healT = smoothstep(0, 1, this.dissolve);

    // 1. Update node markers
    for (const entry of this.nodeEntries.values()) {
      const {
        node,
        coreMesh,
        coreMat,
        edgeMat,
        spriteMat,
        glowSprite,
        ringMesh,
        ringMat,
        baseColor,
        baseGlowScale,
        phase
      } = entry;

      const isSelected = this.selectedNodeId === node.id;
      const isHovered = this.hoveredNodeId === node.id;
      const isHighlighted = this.highlightedNodeIds.has(node.id);
      const matchesFilter = matchesWorldFilter(node, this.worldFilter);

      let targetAlpha = matchesFilter ? 1.0 : 0.16;
      if (isSelected || isHovered || isHighlighted) {
        targetAlpha = Math.max(targetAlpha, 0.95);
      }

      if (node.dissolves) {
        const dissolveFade = 1 - smoothstep(0.15, 0.9, this.dissolve);
        targetAlpha *= dissolveFade;
        this._tmpColor.copy(baseColor).lerp(this.emberColor, smoothstep(0.05, 0.65, this.dissolve));
      } else {
        // Origin Survivors & Anchors brighten serenely to #F5F7FA
        this._tmpColor.copy(baseColor).lerp(this.originColor, healT);
        if (this.dissolve > 0.4) {
          targetAlpha = Math.max(targetAlpha, healT);
        }
      }

      entry.currentAlpha += (targetAlpha - entry.currentAlpha) * Math.min(1, safeDt * 10);
      const alpha = entry.currentAlpha;

      const pulse = 1 + 0.08 * Math.sin(t * 2.4 + phase);
      let targetScale = 1.0;
      if (isSelected) targetScale = 1.48;
      else if (isHovered || isHighlighted) targetScale = 1.26;
      else if (!node.dissolves && this.dissolve > 0.65) targetScale = 1.15;

      entry.currentScale += (targetScale - entry.currentScale) * Math.min(1, safeDt * 10);
      const scale = entry.currentScale;

      coreMesh.rotation.y += safeDt * (isSelected ? 1.15 : 0.42);
      coreMesh.rotation.x = Math.sin(t * 0.6 + phase) * 0.16;
      coreMesh.scale.setScalar(scale * pulse);
      coreMesh.visible = alpha > 0.015;

      coreMat.color.copy(this._tmpColor);
      coreMat.opacity = 0.92 * alpha;
      edgeMat.opacity = 0.45 * alpha;

      const glowBoost = isSelected ? 1.65 : isHighlighted || isHovered ? 1.35 : 1.0;
      const gScale = baseGlowScale * scale * glowBoost * (0.94 + 0.08 * Math.sin(t * 3.1 + phase));
      glowSprite.scale.set(gScale, gScale, 1);
      glowSprite.visible = alpha > 0.015;
      spriteMat.color.copy(this._tmpColor);
      spriteMat.opacity = (isSelected ? 0.95 : 0.72) * alpha;

      if (ringMesh && ringMat) {
        ringMesh.visible = alpha > 0.015;
        ringMesh.rotation.z += safeDt * 0.35;
        ringMesh.scale.setScalar(scale);
        ringMat.color.copy(this._tmpColor);
        ringMat.opacity = (isSelected ? 0.78 : 0.48) * alpha;
      }
    }

    // 2. Update dissolving node golden sparks
    if (this.dissolveSparks) {
      if (isCollapsedOrDissolving && this.dissolve < 0.995) {
        this.dissolveSparks.visible = true;
        const posAttr = this.dissolveSparks.geometry.getAttribute('position');
        const arr = posAttr.array;

        for (let i = 0; i < this._sparkMeta.length; i++) {
          const m = this._sparkMeta[i];
          const localT = Math.max(0, (this.dissolve - m.delay) / (1 - m.delay));
          const swirl = m.angle + t * m.speed + localT * 2.2;
          const r = m.radius * (1 + localT * 2.4);
          arr[i * 3] = m.entry.knotVec.x + Math.cos(swirl) * r;
          arr[i * 3 + 1] = m.entry.knotVec.y + localT * 2.6 + Math.sin(t * 2 + i) * 0.08;
          arr[i * 3 + 2] = m.entry.knotVec.z + Math.sin(swirl) * r;
        }
        posAttr.needsUpdate = true;

        const env = Math.sin(Math.min(1, this.dissolve) * Math.PI);
        this.dissolveSparks.material.opacity = 0.85 * Math.pow(env, 0.7);
      } else {
        this.dissolveSparks.visible = false;
      }
    }

    // 3. Update motif resonance shimmering beads
    for (let i = 0; i < this.motifArcs.length; i++) {
      const arc = this.motifArcs[i];
      const shimmer = 0.85 + 0.15 * Math.sin(t * 3.2 + i * 1.5);
      arc.coreMat.opacity = 0.78 * arc.baseFade * shimmer;
      arc.haloMat.opacity = 0.24 * arc.baseFade * shimmer;

      const posAttr = arc.beadGeo.getAttribute('position');
      const arr = posAttr.array;
      for (let b = 0; b < arc.beadCount; b++) {
        const u = (b / arc.beadCount + t * 0.28) % 1;
        arc.curve.getPointAt(u, this._tmpVecA);
        arr[b * 3] = this._tmpVecA.x;
        arr[b * 3 + 1] = this._tmpVecA.y;
        arr[b * 3 + 2] = this._tmpVecA.z;
      }
      posAttr.needsUpdate = true;
    }

    // 4. Pulse selected causal arcs gently
    for (const item of this.edgeAnimatedMaterials) {
      item.mat.opacity = item.baseOpacity * (0.82 + 0.18 * Math.sin(t * 2.8 + item.phase));
    }

    // 5. Update active causal pulses traveling back to 08.11.1971
    for (let i = this.activePulses.length - 1; i >= 0; i--) {
      const p = this.activePulses[i];
      p.progress += safeDt / p.duration;

      if (p.progress >= 1) {
        this._spawnShockwave(new THREE.Vector3(0, 0.08, 0), p.pulseColor);
        this.pulseGroup.remove(p.headSprite, p.innerSphere, p.trailPoints);
        p.headMat.dispose();
        p.innerGeo.dispose();
        p.innerMat.dispose();
        p.trailGeo.dispose();
        p.trailMat.dispose();
        this.activePulses.splice(i, 1);
        continue;
      }

      const headU = Math.min(1, p.progress);
      p.curve.getPointAt(headU, this._tmpVecA);
      p.headSprite.position.copy(this._tmpVecA);
      p.innerSphere.position.copy(this._tmpVecA);

      const posAttr = p.trailGeo.getAttribute('position');
      const arr = posAttr.array;
      for (let k = 0; k < PULSE_TRAIL_COUNT; k++) {
        const trailU = Math.max(0, headU - k * 0.016);
        p.curve.getPointAt(trailU, this._tmpVecB);
        arr[k * 3] = this._tmpVecB.x;
        arr[k * 3 + 1] = this._tmpVecB.y;
        arr[k * 3 + 2] = this._tmpVecB.z;
      }
      posAttr.needsUpdate = true;
    }

    // 6. Update bridge shockwave rings
    for (let i = this.activeShockwaves.length - 1; i >= 0; i--) {
      const sw = this.activeShockwaves[i];
      sw.age += safeDt;
      if (sw.age < 0) continue;

      const u = sw.age / sw.duration;
      if (u >= 1) {
        this.pulseGroup.remove(sw.mesh);
        sw.geo.dispose();
        sw.mat.dispose();
        this.activeShockwaves.splice(i, 1);
        continue;
      }

      const eased = 1 - Math.pow(1 - u, 3);
      sw.mesh.scale.setScalar(1 + eased * sw.maxScale);
      sw.mat.opacity = sw.startOpacity * Math.pow(1 - u, 1.6);
    }
  }

  getProjectedLabels(camera, width, height) {
    const cam = camera || this.camera;
    const labels = [];

    for (const entry of this.nodeEntries.values()) {
      const { node, currentPos } = entry;
      const isDissolved = node.dissolves && this.dissolve > 0.55;
      const isSelected = this.selectedNodeId === node.id;
      const isHovered = this.hoveredNodeId === node.id;
      const isHighlighted = this.highlightedNodeIds.has(node.id);
      const matchesFilter = matchesWorldFilter(node, this.worldFilter);

      this._projVec.set(currentPos.x, currentPos.y + 0.34, currentPos.z);
      this._projVec.project(cam);

      const inFrustum = this._projVec.z >= -1 && this._projVec.z <= 1;
      const x = (this._projVec.x * 0.5 + 0.5) * width;
      const y = (-this._projVec.y * 0.5 + 0.5) * height;
      const inBounds = x >= -48 && x <= width + 48 && y >= -48 && y <= height + 48;

      const visible =
        !isDissolved &&
        inFrustum &&
        inBounds &&
        (matchesFilter || isSelected || isHovered || isHighlighted);

      labels.push({
        id: node.id,
        name: node.name,
        subtitle: node.subtitle,
        world: node.world,
        x,
        y,
        visible,
        isSelected,
        isHovered,
        isHighlighted,
        isSurvivor: !node.dissolves,
        dissolves: node.dissolves
      });
    }

    return labels;
  }

  dispose() {
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    this.domElement.removeEventListener('pointermove', this._onPointerMove);
    this.domElement.removeEventListener('pointerup', this._onPointerUp);
    this.domElement.removeEventListener('pointerleave', this._onPointerLeave);
    this.domElement.style.cursor = '';

    this._clearGroup(this.edgesGroup);
    this._clearGroup(this.motifGroup);
    this._clearGroup(this.pulseGroup);
    this._clearGroup(this.sparkGroup);
    this._clearGroup(this.nodesGroup);

    if (this._sharedHitGeo) this._sharedHitGeo.dispose();
    if (this._sharedHitMat) this._sharedHitMat.dispose();
    if (this.glowTexture) this.glowTexture.dispose();

    this.scene.remove(this.root);
    this.nodeEntries.clear();
    this.hitMeshes = [];
    this.activePulses = [];
    this.activeShockwaves = [];
    this.motifArcs = [];
    this.edgeAnimatedMaterials = [];
  }
}
