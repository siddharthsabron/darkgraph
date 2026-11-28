import * as THREE from 'three';
import { COLORS } from '../data/coordinates.js';
import {
  headlightConeVertexShader,
  headlightConeFragmentShader
} from './shaders.js';

/**
 * Procedural miniature rainy bridge diorama at (0, 0, 0) — 08.11.1971 Origin Anchor.
 * Features dark obsidian deck, twin guardrails, wet reflective centerline,
 * stylized car silhouette, twin volumetric additive headlight cones,
 * localized headlight mist/rain particles, and twin golden/cyan angelic shimmer cues.
 */
export function createBridgeDiorama() {
  const group = new THREE.Group();
  group.position.set(0, -0.08, 0);

  const disposables = [];
  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  // 1. Dark obsidian bridge deck
  const deckGeo = track(new THREE.BoxGeometry(3.8, 0.12, 1.32));
  const deckMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.28,
      metalness: 0.55
    })
  );
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, -0.06, 0);
  group.add(deck);

  // Subtle bridge under-arch / abutment supports
  const pierGeo = track(new THREE.BoxGeometry(0.18, 0.55, 1.18));
  const pierMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x080a0f,
      roughness: 0.65,
      metalness: 0.25
    })
  );
  for (const px of [-1.45, 1.45]) {
    const pier = new THREE.Mesh(pierGeo, pierMat);
    pier.position.set(px, -0.34, 0);
    group.add(pier);
  }

  // 2. Wet reflective centerline (subtle dashed rain-slick markings)
  const stripeGeo = track(new THREE.BoxGeometry(0.24, 0.008, 0.032));
  const stripeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xb6c7de,
      transparent: true,
      opacity: 0.42
    })
  );
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(i * 0.48, 0.005, 0);
    group.add(stripe);
  }

  // Wet puddle sheen plane across deck surface
  const sheenGeo = track(new THREE.PlaneGeometry(3.6, 1.06));
  const sheenMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x1a2638,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  const sheen = new THREE.Mesh(sheenGeo, sheenMat);
  sheen.rotation.x = -Math.PI / 2;
  sheen.position.y = 0.006;
  group.add(sheen);

  // 3. Twin guardrails + stanchion posts
  const railGeo = track(new THREE.BoxGeometry(3.75, 0.035, 0.03));
  const postGeo = track(new THREE.BoxGeometry(0.032, 0.16, 0.032));
  const railMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x252c38,
      roughness: 0.4,
      metalness: 0.72
    })
  );

  for (const rz of [-0.58, 0.58]) {
    const topRail = new THREE.Mesh(railGeo, railMat);
    topRail.position.set(0, 0.15, rz);
    group.add(topRail);

    for (let i = -4; i <= 4; i++) {
      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(i * 0.44, 0.08, rz);
      group.add(post);
    }
  }

  // 4. Minimalist stylized 1970s car silhouette (Marek & Sonja)
  const carGroup = new THREE.Group();
  carGroup.position.set(-0.52, 0.02, -0.14);

  const bodyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x151922,
      roughness: 0.35,
      metalness: 0.65
    })
  );
  const lowerBodyGeo = track(new THREE.BoxGeometry(0.56, 0.11, 0.25));
  const lowerBody = new THREE.Mesh(lowerBodyGeo, bodyMat);
  lowerBody.position.set(0, 0.075, 0);
  carGroup.add(lowerBody);

  const cabinGeo = track(new THREE.BoxGeometry(0.28, 0.085, 0.21));
  const cabin = new THREE.Mesh(cabinGeo, bodyMat);
  cabin.position.set(-0.03, 0.16, 0);
  carGroup.add(cabin);

  // Headlight bulbs & subtle red taillights
  const lampGeo = track(new THREE.BoxGeometry(0.015, 0.024, 0.04));
  const headLampMat = track(new THREE.MeshBasicMaterial({ color: 0xfff0cc }));
  const tailLampMat = track(new THREE.MeshBasicMaterial({ color: 0xaa2e2e }));

  for (const lz of [-0.082, 0.082]) {
    const hl = new THREE.Mesh(lampGeo, headLampMat);
    hl.position.set(0.282, 0.078, lz);
    carGroup.add(hl);

    const tl = new THREE.Mesh(lampGeo, tailLampMat);
    tl.position.set(-0.282, 0.082, lz);
    carGroup.add(tl);
  }

  // 5. Twin volumetric additive headlight cones pointing +X along the bridge
  const coneLength = 1.65;
  const coneGeo = track(new THREE.ConeGeometry(0.32, coneLength, 24, 1, true));
  const headlightUniforms = {
    uTime: { value: 0.0 },
    uIntensity: { value: 0.34 },
    uColor: { value: new THREE.Color(0xffe7b3) }
  };
  const coneMat = track(
    new THREE.ShaderMaterial({
      vertexShader: headlightConeVertexShader,
      fragmentShader: headlightConeFragmentShader,
      uniforms: headlightUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    })
  );

  for (const lz of [-0.082, 0.082]) {
    const cone = new THREE.Mesh(coneGeo, coneMat);
    // Default ConeGeometry apex is at +Y, base at -Y; rotate -PI/2 around Z so apex is at -X
    cone.rotation.z = Math.PI / 2;
    cone.position.set(0.28 + coneLength * 0.5, 0.072, lz);
    carGroup.add(cone);
  }

  group.add(carGroup);

  // 6. Localized mist/rain particles catching the headlight beams
  const mistCount = 96;
  const mistPositions = new Float32Array(mistCount * 3);
  const mistSeeds = new Float32Array(mistCount);
  for (let i = 0; i < mistCount; i++) {
    const i3 = i * 3;
    // Concentrate in front of the car inside the beam cone
    const t = Math.random();
    mistPositions[i3] = -0.22 + t * 1.75;
    mistPositions[i3 + 1] = 0.04 + Math.random() * 0.42;
    mistPositions[i3 + 2] = -0.14 + (Math.random() - 0.5) * (0.22 + t * 0.44);
    mistSeeds[i] = Math.random() * Math.PI * 2;
  }

  const mistGeo = track(new THREE.BufferGeometry());
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3));
  const mistMat = track(
    new THREE.PointsMaterial({
      color: 0xffe4ad,
      size: 0.036,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  const mistPoints = new THREE.Points(mistGeo, mistMat);
  group.add(mistPoints);

  // 7. Twin angelic shimmer cue (Jonas gold #FFBE4F & Martha ice-cyan #7CC6FE)
  // Positioned ahead of the car on the bridge; intensifies gently around uDissolve > 0.35
  const angelGroup = new THREE.Group();
  angelGroup.position.set(0.68, 0.24, 0.06);

  const angelMatGold = track(
    new THREE.MeshBasicMaterial({
      color: 0xffbe4f,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  const angelMatCyan = track(
    new THREE.MeshBasicMaterial({
      color: COLORS.EVA,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  const wispGeo = track(new THREE.CylinderGeometry(0.014, 0.042, 0.42, 12, 1, true));
  const haloGeo = track(new THREE.TorusGeometry(0.11, 0.008, 8, 28));

  const jonasWisp = new THREE.Mesh(wispGeo, angelMatGold);
  jonasWisp.position.set(-0.08, 0, -0.09);
  angelGroup.add(jonasWisp);

  const marthaWisp = new THREE.Mesh(wispGeo, angelMatCyan);
  marthaWisp.position.set(0.08, 0, 0.09);
  angelGroup.add(marthaWisp);

  const jonasHalo = new THREE.Mesh(haloGeo, angelMatGold);
  jonasHalo.rotation.x = Math.PI / 2;
  jonasHalo.position.set(-0.08, 0.16, -0.09);
  angelGroup.add(jonasHalo);

  const marthaHalo = new THREE.Mesh(haloGeo, angelMatCyan);
  marthaHalo.rotation.x = Math.PI / 2;
  marthaHalo.position.set(0.08, 0.16, 0.09);
  angelGroup.add(marthaHalo);

  group.add(angelGroup);

  // Subtle localized bridge key light so the obsidian deck & guardrails catch rim sheen
  const bridgeLight = new THREE.PointLight(0xffdfb0, 1.35, 4.8, 1.8);
  bridgeLight.position.set(0.25, 0.72, 0.45);
  group.add(bridgeLight);

  const update = (dt, elapsed, dissolve = 0.0) => {
    headlightUniforms.uTime.value = elapsed;

    // Headlights shimmer delicately as the car approaches/stops on the bridge
    const pulse = 0.92 + 0.08 * Math.sin(elapsed * 2.2);
    headlightUniforms.uIntensity.value = 0.34 * pulse;

    // Animate localized mist particles drifting gently through headlight beams
    const posAttr = mistGeo.getAttribute('position');
    const arr = posAttr.array;
    for (let i = 0; i < mistCount; i++) {
      const i3 = i * 3;
      arr[i3 + 1] -= dt * 0.24;
      arr[i3] += dt * 0.08 * Math.sin(elapsed + mistSeeds[i]);
      if (arr[i3 + 1] < 0.02) {
        arr[i3 + 1] = 0.46;
      }
    }
    posAttr.needsUpdate = true;

    // Angelic shimmer cue intensifies around uDissolve > 0.35 and gently softens at full collapse
    const rise = THREE.MathUtils.smoothstep(dissolve, 0.25, 0.68);
    const settle = 1.0 - 0.52 * THREE.MathUtils.smoothstep(dissolve, 0.85, 1.0);
    const shimmer = (0.04 + 0.46 * rise * settle) * (0.85 + 0.15 * Math.sin(elapsed * 3.2));

    angelMatGold.opacity = shimmer;
    angelMatCyan.opacity = shimmer * 0.92;
    jonasHalo.rotation.z = elapsed * 0.45;
    marthaHalo.rotation.z = -elapsed * 0.45;
    angelGroup.position.y = 0.24 + Math.sin(elapsed * 1.4) * 0.025;
  };

  const dispose = () => {
    for (const obj of disposables) {
      if (typeof obj.dispose === 'function') {
        obj.dispose();
      }
    }
  };

  return { group, update, dispose };
}
