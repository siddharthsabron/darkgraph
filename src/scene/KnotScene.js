import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { COLORS, DEFAULT_CAMERA } from '../data/coordinates.js';
import {
  buildKnotParticles,
  buildKnotTubes,
  buildRainAshField
} from './geometry.js';
import { createBridgeDiorama } from './bridgeDiorama.js';

const WORLD_FILTER_IDS = {
  ALL: -1.0,
  ORIGIN: 0.0,
  ADAM: 1.0,
  EVA: 2.0,
  LOOPHOLE: 3.0
};

function toVec3(val) {
  if (val instanceof THREE.Vector3) return val.clone();
  if (Array.isArray(val)) return new THREE.Vector3(val[0] || 0, val[1] || 0, val[2] || 0);
  return new THREE.Vector3();
}

export class KnotScene {
  constructor() {
    this.container = null;
    this.isTouch = false;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.composer = null;
    this.bloomPass = null;

    this.knotParticles = null;
    this.knotTubes = null;
    this.rainAsh = null;
    this.bridgeDiorama = null;

    this.dissolveValue = 0.0;
    this.filterWorldId = -1.0;
    this.motifTarget = 0.0;
    this.motifCurrent = 0.0;

    this._flight = null;
    this._resizeObserver = null;
    this._onWindowResize = null;
    this._onControlsStart = null;
    this._disposed = false;
  }

  mount(container, { isTouch = false } = {}) {
    this.container = container;
    this.isTouch = Boolean(isTouch);

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.isTouch ? 1.5 : 2);

    // 1. Scene & Atmospheric Void
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLORS.BG);
    this.scene.fog = new THREE.FogExp2(COLORS.BG, 0.017);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 180);
    this.camera.position.set(...DEFAULT_CAMERA.position);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // 4. OrbitControls with smooth damping and touch gestures
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...DEFAULT_CAMERA.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = true;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 54.0;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.85;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };
    this.controls.update();

    // Immediately yield camera flight when user drags/pinches
    this._onControlsStart = () => {
      this._flight = null;
    };
    this.controls.addEventListener('start', this._onControlsStart);

    // 5. Subtle ambient lighting for bridge diorama
    const ambient = new THREE.AmbientLight(0x202836, 0.85);
    this.scene.add(ambient);

    // 6. Scene procedural elements
    this.knotParticles = buildKnotParticles(this.isTouch);
    this.knotParticles.material.uniforms.uPixelRatio.value = pixelRatio;
    this.scene.add(this.knotParticles.points);

    this.knotTubes = buildKnotTubes();
    this.scene.add(this.knotTubes.group);

    this.rainAsh = buildRainAshField(this.isTouch);
    this.rainAsh.material.uniforms.uPixelRatio.value = pixelRatio;
    this.scene.add(this.rainAsh.points);

    this.bridgeDiorama = createBridgeDiorama();
    this.scene.add(this.bridgeDiorama.group);

    // 7. Post-processing bloom pipeline with graceful fallback
    try {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);

      const renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(renderPass);

      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.48,
        0.6,
        0.42
      );
      this.composer.addPass(this.bloomPass);

      const outputPass = new OutputPass();
      this.composer.addPass(outputPass);
    } catch {
      this.composer = null;
      this.bloomPass = null;
    }

    // 8. Responsive Resize handling
    this._onWindowResize = () => this.resize();
    window.addEventListener('resize', this._onWindowResize);

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(container);
    }
  }

  setDissolve(val) {
    this.dissolveValue = THREE.MathUtils.clamp(Number(val) || 0, 0, 1);

    if (this.knotParticles) {
      this.knotParticles.material.uniforms.uDissolve.value = this.dissolveValue;
    }
    if (this.knotTubes) {
      for (const item of this.knotTubes.items) {
        item.material.uniforms.uDissolve.value = this.dissolveValue;
      }
    }
    if (this.rainAsh) {
      this.rainAsh.material.uniforms.uDissolve.value = this.dissolveValue;
    }
  }

  setWorldFilter(filter) {
    const id = Object.prototype.hasOwnProperty.call(WORLD_FILTER_IDS, filter)
      ? WORLD_FILTER_IDS[filter]
      : -1.0;
    this.filterWorldId = id;

    if (this.knotParticles) {
      this.knotParticles.material.uniforms.uFilterWorld.value = id;
    }
    if (this.knotTubes) {
      for (const item of this.knotTubes.items) {
        item.material.uniforms.uFilterWorld.value = id;
      }
    }
  }

  setMotifOverlay(enabled) {
    this.motifTarget = enabled ? 1.0 : 0.0;
  }

  flyTo(camPos, lookAt, duration = 1.35) {
    if (!this.camera || !this.controls) return;
    const endPos = toVec3(camPos);
    const endTarget = toVec3(lookAt);

    if (duration <= 0.01) {
      this._flight = null;
      this.camera.position.copy(endPos);
      this.controls.target.copy(endTarget);
      this.controls.update();
      return;
    }

    this._flight = {
      startPos: this.camera.position.clone(),
      endPos,
      startTarget: this.controls.target.clone(),
      endTarget,
      elapsed: 0,
      duration
    };
  }

  resetView() {
    this.flyTo(DEFAULT_CAMERA.position, DEFAULT_CAMERA.target, 1.35);
  }

  update(dt, elapsed) {
    if (this._disposed || !this.renderer || !this.scene || !this.camera) return;

    const safeDt = Math.min(dt || 0.016, 0.05);

    // Smooth motif overlay blend
    this.motifCurrent += (this.motifTarget - this.motifCurrent) * Math.min(1, safeDt * 6.0);

    // Camera flight interpolation
    if (this._flight && this.controls) {
      this._flight.elapsed += safeDt;
      const rawT = Math.min(1, this._flight.elapsed / this._flight.duration);
      const ease =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      this.camera.position.lerpVectors(this._flight.startPos, this._flight.endPos, ease);
      this.controls.target.lerpVectors(this._flight.startTarget, this._flight.endTarget, ease);

      if (rawT >= 1) {
        this._flight = null;
      }
    }

    if (this.controls) {
      this.controls.update();
    }

    // Update GPU shader uniforms
    if (this.knotParticles) {
      const u = this.knotParticles.material.uniforms;
      u.uTime.value = elapsed;
      u.uMotifHighlight.value = this.motifCurrent;
    }

    if (this.knotTubes) {
      for (const item of this.knotTubes.items) {
        const u = item.material.uniforms;
        u.uTime.value = elapsed;
        u.uMotifHighlight.value = this.motifCurrent;
      }
    }

    if (this.rainAsh) {
      this.rainAsh.material.uniforms.uTime.value = elapsed;
    }

    if (this.bridgeDiorama) {
      this.bridgeDiorama.update(safeDt, elapsed, this.dissolveValue);
    }

    // Render with UnrealBloomPass composer, falling back cleanly if needed
    if (this.composer) {
      try {
        this.composer.render();
        return;
      } catch {
        this.composer = null;
      }
    }
    this.renderer.render(this.scene, this.camera);
  }

  getCamera() {
    return this.camera;
  }

  getScene() {
    return this.scene;
  }

  getRenderer() {
    return this.renderer;
  }

  getParticleCount() {
    return this.knotParticles ? this.knotParticles.count : 0;
  }

  captureDataURL() {
    if (!this.renderer || !this.scene || !this.camera) return null;
    if (this.composer) {
      try {
        this.composer.render();
      } catch {
        this.renderer.render(this.scene, this.camera);
      }
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    return this.renderer.domElement.toDataURL('image/png');
  }

  resize() {
    if (!this.container || !this.renderer || !this.camera) return;

    const width = this.container.clientWidth || window.innerWidth || 1280;
    const height = this.container.clientHeight || window.innerHeight || 720;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.isTouch ? 1.5 : 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);

    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(width, height);
    }

    if (this.knotParticles) {
      this.knotParticles.material.uniforms.uPixelRatio.value = pixelRatio;
    }
    if (this.rainAsh) {
      this.rainAsh.material.uniforms.uPixelRatio.value = pixelRatio;
    }
  }

  dispose() {
    this._disposed = true;

    if (this._onWindowResize) {
      window.removeEventListener('resize', this._onWindowResize);
      this._onWindowResize = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this.controls) {
      if (this._onControlsStart) {
        this.controls.removeEventListener('start', this._onControlsStart);
      }
      this.controls.dispose();
      this.controls = null;
    }

    if (this.knotParticles) {
      this.knotParticles.geometry.dispose();
      this.knotParticles.material.dispose();
      this.knotParticles = null;
    }
    if (this.knotTubes) {
      for (const item of this.knotTubes.items) {
        item.geometry.dispose();
        item.material.dispose();
      }
      this.knotTubes = null;
    }
    if (this.rainAsh) {
      this.rainAsh.geometry.dispose();
      this.rainAsh.material.dispose();
      this.rainAsh = null;
    }
    if (this.bridgeDiorama) {
      this.bridgeDiorama.dispose();
      this.bridgeDiorama = null;
    }

    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }
  }
}
