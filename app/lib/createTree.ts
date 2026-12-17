import * as THREE from "three";
import { treeGiftIds } from "./floor-gifts";
import type { Ornament, SceneView } from "./types";

interface TreeOptions {
  ornaments: Ornament[];
  onPick: (id: string) => void;
  label: HTMLElement | null;
  antialias?: boolean;
  interactiveGifts?: boolean;
}

interface GiftBox {
  id: string;
  root: THREE.Group;
  shake: THREE.Group;
  lid: THREE.Group;
  sparks: { mesh: THREE.Mesh; dir: THREE.Vector3 }[];
  opened: boolean;
  playing: boolean;
  started: number;
  onDone: (() => void) | null;
}

interface TreeEntry {
  id: string;
  label: string;
  angle: number;
  holder: THREE.Group;
  material: THREE.MeshPhysicalMaterial;
  ring: THREE.Mesh;
  pip: THREE.Mesh;
  candle: THREE.Group;
  flame: THREE.Mesh;
  flameLight: THREE.PointLight;
  opened: boolean;
}

export function createTreeView(canvas: HTMLCanvasElement, options: TreeOptions): SceneView {
  const ornaments = options.ornaments;
  const onPick = options.onPick;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const antialias = options.antialias !== false;
  const gl = takeWebGL2(canvas, antialias);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias,
    alpha: true,
  });
  const firefox = /firefox/i.test(navigator.userAgent);
  renderer.setPixelRatio(firefox ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environment = makeEnvironment();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  const restPosition = new THREE.Vector3(0.08, 1.7, 6.15);
  const restLook = new THREE.Vector3(0, 1.22, 0);
  const zoomPosition = new THREE.Vector3(0.04, 0.38, 2.05);
  const zoomLook = new THREE.Vector3(0, 2.35, 0);
  const zoomOffset = new THREE.Vector3().subVectors(zoomPosition, zoomLook);
  const focus = new THREE.Vector3();
  const smoothFocus = zoomLook.clone();
  const framedLook = new THREE.Vector3();
  const framedPosition = new THREE.Vector3();
  const cameraPosition = restPosition.clone();
  const cameraLook = restLook.clone();
  camera.position.copy(restPosition);
  camera.lookAt(restLook);

  scene.add(new THREE.AmbientLight(0xd7e6ff, 0.55));

  const key = new THREE.DirectionalLight(0xe7f1ff, 1.15);
  key.position.set(-3.2, 5.5, 4.2);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x8eb6ef, 0.5);
  fill.position.set(4.2, 2.2, 2.4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x3d7dff, 0.62);
  rim.position.set(-1.2, 2.4, -4);
  scene.add(rim);

  const treeGlow = new THREE.PointLight(0x4d8dff, 1.6, 7, 2);
  treeGlow.position.set(0, 1.45, 0.35);
  scene.add(treeGlow);

  const rig = new THREE.Group();
  const pivot = new THREE.Group();
  rig.add(pivot);
  scene.add(rig);

  const pine = [
    new THREE.MeshStandardMaterial({ color: 0x148a45, roughness: 0.78, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x1eae58, roughness: 0.74, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x32c46c, roughness: 0.7, flatShading: true }),
  ];
  const gold = new THREE.MeshStandardMaterial({
    color: 0xf4b4cc,
    metalness: 0.62,
    roughness: 0.32,
    emissive: 0xa04570,
    emissiveIntensity: 0.18,
  });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.84 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xfff2f6, roughness: 0.8 });
  const snowMat = new THREE.MeshBasicMaterial({ map: snowTexture(), transparent: true, depthWrite: false });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.46, 10), trunkMat);
  trunk.position.y = 0.23;
  pivot.add(trunk);

  const tiers = [
    { y: 0.82, radius: 1.18, height: 1.02, branches: 8, reach: 0.58, mat: 0 },
    { y: 1.32, radius: 0.92, height: 0.86, branches: 7, reach: 0.5, mat: 1 },
    { y: 1.76, radius: 0.66, height: 0.72, branches: 6, reach: 0.4, mat: 1 },
    { y: 2.12, radius: 0.44, height: 0.58, branches: 5, reach: 0.3, mat: 2 },
    { y: 2.4, radius: 0.26, height: 0.44, branches: 4, reach: 0.2, mat: 2 },
  ];

  tiers.forEach((tier, tierIndex) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.radius, tier.height, 8), pine[tier.mat]);
    cone.position.y = tier.y;
    cone.rotation.y = tierIndex * 0.45;
    pivot.add(cone);

    for (let i = 0; i < tier.branches; i += 1) {
      const angle = (i / tier.branches) * Math.PI * 2 + tierIndex * 0.55;
      const reach = tier.reach * (0.82 + (i % 3) * 0.1);
      const dir = new THREE.Vector3(Math.sin(angle), -0.42, Math.cos(angle)).normalize();
      const branch = new THREE.Mesh(new THREE.ConeGeometry(reach * 0.28, reach, 5), pine[Math.min(tier.mat + 1, 2)]);
      const base = new THREE.Vector3(Math.sin(angle) * tier.radius * 0.38, tier.y - tier.height * 0.08, Math.cos(angle) * tier.radius * 0.38);
      branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      branch.position.copy(base).addScaledVector(dir, reach * 0.5);
      pivot.add(branch);

      if (i % 2 === 0) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), snowCapMat);
        cap.position.copy(base).addScaledVector(dir, reach * 0.92);
        pivot.add(cap);
      }
    }
  });

  const bulbGeo = new THREE.SphereGeometry(0.048, 10, 8);
  const bulbColors = [0x4d8dff, 0x8eb6ff, 0x1f5fe0, 0xd6e6ff];
  const bulbs: THREE.Mesh[] = [];
  for (let i = 0; i < 32; i += 1) {
    const t = i / 32;
    const y = 0.48 + t * 2.05;
    const angle = i * 0.95;
    const radius = (1.12 - t * 0.86) * 0.78;
    const material = new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] });
    const bulb = new THREE.Mesh(bulbGeo, material);
    bulb.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
    bulb.userData.phase = i * 0.7;
    pivot.add(bulb);
    bulbs.push(bulb);
  }

  const giftBoxes = addGifts(pivot, options.interactiveGifts === true);
  const snow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), snowMat);
  snow.rotation.x = -Math.PI / 2;
  snow.position.y = 0.01;
  pivot.add(snow);

  const ballColors: Record<string, number> = {
    ruby: 0xe11d48,
    gold: 0xffd000,
    emerald: 0x12a34a,
    sapphire: 0x2f6bff,
    blush: 0xff4d88,
    ice: 0x5ad4ff,
    amber: 0xff8a00,
  };
  const sphere = new THREE.SphereGeometry(0.13, 32, 24);
  const capGeo = new THREE.CylinderGeometry(0.03, 0.038, 0.05, 8);
  const ringGeo = new THREE.TorusGeometry(0.17, 0.012, 8, 24);
  const waxGeo = new THREE.CylinderGeometry(0.02, 0.024, 0.078, 8);
  const wickGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.016, 5);
  const flameGeo = new THREE.SphereGeometry(0.022, 8, 6);
  flameGeo.scale(0.72, 1.55, 0.72);
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xfff3d4, roughness: 0.62 });
  const wickMat = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.8 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffe14a });
  const entries: TreeEntry[] = [];

  ornaments
    .filter((ornament) => ornament.kind !== "star" && !treeGiftIds.has(ornament.id))
    .forEach((ornament, index, list) => {
      const t = list.length === 1 ? 0.5 : index / (list.length - 1);
      const angle = index * 2.399963;
      const y = 0.58 + t * 1.58;
      const radius = 1.05 - t * 0.66;
      const color = ballColors[ornament.color] || 0xe0b44e;
      const material = new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.12,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.18,
        emissive: color,
        emissiveIntensity: 0.28,
      });
      const holder = new THREE.Group();
      holder.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
      const ball = new THREE.Mesh(sphere, material);
      const cap = new THREE.Mesh(capGeo, gold);
      cap.position.y = 0.15;
      const ring = new THREE.Mesh(ringGeo, gold);
      ring.visible = false;
      const pip = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff1b8 }),
      );
      pip.position.set(Math.sin(angle) * 0.17, -0.04, Math.cos(angle) * 0.17);
      pip.visible = false;
      const candle = new THREE.Group();
      candle.position.set(Math.sin(angle) * 0.2, 0.1, Math.cos(angle) * 0.2);
      candle.scale.setScalar(1.8);
      candle.visible = false;
      const wax = new THREE.Mesh(waxGeo, waxMat);
      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.y = 0.046;
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.y = 0.068;
      const flameLight = new THREE.PointLight(0xffc56a, 0.7, 1.05, 2);
      flameLight.position.y = 0.07;
      candle.add(wax, wick, flame, flameLight);
      holder.add(ball, cap, ring, pip, candle);
      holder.traverse((child: THREE.Object3D) => {
        child.userData.id = ornament.id;
      });
      pivot.add(holder);
      entries.push({
        id: ornament.id,
        label: ornament.label,
        angle,
        holder,
        material,
        ring,
        pip,
        candle,
        flame,
        flameLight,
        opened: false,
      });
    });

  const star = makeStar(gold);
  star.position.y = 2.72;
  star.traverse((child: THREE.Object3D) => {
    child.userData.id = "star";
  });
  pivot.add(star);
  const starMat = star.userData.material;

  const label = options.label;
  const world = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clock = new THREE.Clock();

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let moved = 0;
  let velocity = 0;
  let touched = false;
  let spin: { from: number; to: number; t: number } | null = null;
  let currentId: string | null = null;
  let starReady = false;
  let frontId: string | null = null;
  let zoom = 0;
  let zoomTarget = 0;

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("contextmenu", (event: Event) => event.preventDefault());

  const resizeObserver = new ResizeObserver(() => resize());
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
  resize();
  renderer.setAnimationLoop(animate);

  function onPointerDown(event: PointerEvent) {
    dragging = true;
    touched = true;
    spin = null;
    lastX = event.clientX;
    lastY = event.clientY;
    moved = 0;
    velocity = 0;
    canvas.classList.add("is-dragging");
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (error) {
        /* Pointer capture needs a real gesture. Dragging still works without it. */
      }
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    pivot.rotation.y += dx * 0.0085;
    rig.rotation.x = clamp(rig.rotation.x + dy * 0.0022, 0, 0.2);
    velocity = dx * 0.0085;
  }

  function onPointerUp(event: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove("is-dragging");
    if (moved < 8) pick(event);
  }

  function pick(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pivot.children, true);
    const direct = hits.find((hit) => typeof hit.object.userData.id === "string");
    const id = direct ? direct.object.userData.id : nearestOrnament(event.clientX, event.clientY, rect);
    if (id) onPick(id);
  }

  function nearestOrnament(clientX: number, clientY: number, rect: DOMRect) {
    let bestId = "";
    let bestDistance = 42;
    const consider = (object: THREE.Object3D, id: string) => {
      object.getWorldPosition(world);
      world.project(camera);
      if (world.z < -1 || world.z > 1) return;
      const x = rect.left + (world.x * 0.5 + 0.5) * rect.width;
      const y = rect.top + (-world.y * 0.5 + 0.5) * rect.height;
      const distance = Math.hypot(x - clientX, y - clientY);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestId = id;
      }
    };
    for (const entry of entries) {
      if (entry.holder.visible) consider(entry.holder, entry.id);
    }
    for (const gift of giftBoxes) {
      if (gift.id) consider(gift.root, gift.id);
    }
    if (star.visible) consider(star, "star");
    return bestId;
  }

  function resize() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function animate() {
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    if (spin) {
      spin.t += delta / 0.75;
      const k = easeOut(Math.min(spin.t, 1));
      pivot.rotation.y = spin.from + (spin.to - spin.from) * k;
      if (spin.t >= 1) spin = null;
    } else if (!dragging) {
      if (Math.abs(velocity) > 0.00015) {
        pivot.rotation.y += velocity;
        velocity *= 0.94;
      } else if (!touched && !reduceMotion) {
        pivot.rotation.y += delta * 0.28;
      }
    }

    if (currentId === "star") star.getWorldPosition(focus);
    else {
      const selected = currentId ? entries.find((item) => item.id === currentId) : undefined;
      if (selected) selected.holder.getWorldPosition(focus);
      else focus.copy(zoomLook);
    }
    const follow = currentId ? 1 - Math.pow(0.008, delta) : 1;
    smoothFocus.lerp(focus, reduceMotion ? 1 : follow);
    framedLook.copy(smoothFocus);
    let distance = 1;
    if (smoothFocus.y + zoomOffset.y < 0.36) {
      distance = (0.36 - smoothFocus.y) / zoomOffset.y;
    }
    framedPosition.copy(smoothFocus).addScaledVector(zoomOffset, Math.min(1, Math.max(distance, 0.2)));

    zoom += (zoomTarget - zoom) * (reduceMotion ? 1 : 1 - Math.pow(0.015, delta));
    cameraPosition.lerpVectors(restPosition, framedPosition, zoom);
    cameraLook.lerpVectors(restLook, framedLook, zoom);
    camera.position.copy(cameraPosition);
    camera.lookAt(cameraLook);
    camera.fov = 34 - zoom * 10;
    camera.updateProjectionMatrix();

    bulbs.forEach((bulb) => {
      const glow = 0.55 + Math.sin(time * 3 + bulb.userData.phase) * 0.45;
      bulb.scale.setScalar(glow);
    });

    let closest: TreeEntry | null = null;
    let closestZ = -Infinity;
    for (const entry of entries) {
      entry.holder.getWorldPosition(world);
      const facing = entry.id === currentId;
      const scale = facing ? Math.max(0, 1.18 * (1 - zoom * 1.35)) : 1;
      entry.holder.visible = scale > 0.05;
      if (entry.holder.visible) entry.holder.scale.lerp(tempScale(scale), 1 - Math.pow(0.001, delta));
      const pulse = entry.opened ? (reduceMotion ? 0.55 : 0.5 + Math.sin(time * 4 + entry.angle * 3) * 0.28) : 0;
      entry.material.emissiveIntensity = (facing ? 0.34 : 0.14) + pulse;
      entry.ring.visible = facing && entry.holder.visible;
      entry.pip.visible = entry.opened;
      entry.candle.visible = entry.opened;
      if (entry.opened) {
        const flicker = reduceMotion
          ? 1
          : 0.82 + Math.sin(time * 8 + entry.angle * 4) * 0.14 + Math.sin(time * 15 + entry.angle) * 0.08;
        entry.flame.scale.setScalar(Math.max(0.7, flicker));
        entry.flameLight.intensity = 0.7 + flicker * 0.45;
        entry.pip.scale.setScalar(reduceMotion ? 1 : 0.9 + Math.sin(time * 5 + entry.angle) * 0.18);
      } else {
        entry.flameLight.intensity = 0;
      }
      if (entry.ring.visible) entry.ring.lookAt(camera.position);
      if (world.z > closestZ) {
        closestZ = world.z;
        closest = entry;
      }
    }
    star.visible = !(currentId === "star" && zoom > 0.72);

    if (label) label.hidden = zoom > 0.4 || !closest;
    if (label && closest && zoom <= 0.4 && closest.id !== frontId) {
      frontId = closest.id;
      label.textContent = closest.label;
    }
    if (label && closest && zoom <= 0.4) {
      closest.holder.getWorldPosition(world);
      world.project(camera);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      label.style.left = `${(world.x * 0.5 + 0.5) * width}px`;
      label.style.top = `${(-world.y * 0.5 + 0.5) * height}px`;
    }

    for (const gift of giftBoxes) {
      if (!gift.playing) continue;
      const t = reduceMotion ? 1 : (time - gift.started) / 0.82;
      const shake = t < 0.42 ? Math.sin(t * 48) * 0.09 * (1 - t / 0.42) : 0;
      gift.shake.rotation.z = shake;
      const lift = easeOut(clamp((t - 0.16) / 0.58, 0, 1));
      gift.lid.rotation.z = lift * 1.15;
      gift.sparks.forEach((spark, index) => {
        const flight = easeOut(clamp((t - 0.22 - index * 0.02) / 0.62, 0, 1));
        spark.mesh.position.copy(spark.dir).multiplyScalar(flight * 0.34);
        spark.mesh.position.y += 0.22;
        const fade = flight < 0.18 ? flight / 0.18 : 1 - (flight - 0.18) / 0.82;
        const material = spark.mesh.material as THREE.MeshStandardMaterial;
        material.opacity = Math.max(0, fade);
        spark.mesh.scale.setScalar(Math.max(0.001, fade));
      });
      if (t >= 1) {
        gift.shake.rotation.z = 0;
        gift.lid.rotation.z = 1.15;
        gift.playing = false;
        gift.opened = true;
        gift.sparks.forEach((spark) => {
          const material = spark.mesh.material as THREE.MeshStandardMaterial;
          material.opacity = 0;
        });
        const done = gift.onDone;
        gift.onDone = null;
        done?.();
      }
    }

    const glow = starReady ? 0.45 + Math.sin(time * 3) * 0.35 : 0.12;
    starMat.emissiveIntensity = glow;
    const starScale = starReady ? 1 + Math.sin(time * 3) * 0.04 : 1;
    star.scale.setScalar(starScale);

    renderer.render(scene, camera);
  }

  const scaleVector = new THREE.Vector3();
  function tempScale(value: number) {
    return scaleVector.set(value, value, value);
  }

  return {
    face(id, animate) {
      const entry = entries.find((item) => item.id === id);
      touched = true;
      velocity = 0;
      if (!entry) {
        if (id === "star") spin = null;
        return;
      }
      const target = nearestAngle(pivot.rotation.y, -entry.angle);
      if (!animate || reduceMotion) {
        pivot.rotation.y = target;
        spin = null;
        return;
      }
      spin = { from: pivot.rotation.y, to: target, t: 0 };
    },
    setCurrent(id) {
      currentId = id;
      zoomTarget = id ? 1 : 0;
    },
    setOpened(ids) {
      entries.forEach((entry) => {
        entry.opened = ids.has(entry.id);
      });
    },
    setStarReady(ready) {
      starReady = ready;
    },
    openGift(id, done) {
      const gift = giftBoxes.find((item) => item.id === id);
      if (!gift) {
        done();
        return;
      }
      if (gift.opened) {
        done();
        return;
      }
      if (gift.playing) return;
      if (reduceMotion) {
        gift.lid.rotation.z = 1.15;
        gift.opened = true;
        done();
        return;
      }
      gift.playing = true;
      gift.started = clock.elapsedTime;
      gift.onDone = done;
    },
    starClientPosition() {
      star.getWorldPosition(world);
      world.project(camera);
      const rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + (world.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-world.y * 0.5 + 0.5) * rect.height,
      };
    },
    dispose() {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      const environment = scene.environment;
      if (environment && "dispose" in environment) environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

function takeWebGL2(canvas: HTMLCanvasElement, antialias: boolean) {
  let reason = "";
  const onError = (event: Event) => {
    reason = (event as WebGLContextEvent).statusMessage || reason;
  };
  const width = Math.max(2, Math.floor(canvas.clientWidth || 2));
  const height = Math.max(2, Math.floor(canvas.clientHeight || 2));
  canvas.width = width;
  canvas.height = height;
  canvas.addEventListener("webglcontextcreationerror", onError);
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias,
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: "default",
    failIfMajorPerformanceCaveat: false,
  });
  canvas.removeEventListener("webglcontextcreationerror", onError);
  if (!gl || gl.isContextLost()) {
    throw new Error(reason || "Error creating WebGL context.");
  }
  return gl;
}

function makeStar(gold: THREE.MeshStandardMaterial) {
  const shape = new THREE.Shape();
  const spikes = 5;
  for (let i = 0; i < spikes * 2; i += 1) {
    const radius = i % 2 === 0 ? 0.26 : 0.11;
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geometry.center();
  const material = gold.clone();
  material.color.setHex(0xffe14a);
  material.emissive.setHex(0xffea00);
  material.emissiveIntensity = 0.75;
  const group = new THREE.Group();
  const front = new THREE.Mesh(geometry, material);
  const side = new THREE.Mesh(geometry, material);
  side.rotation.y = Math.PI / 2;
  group.add(front, side);
  group.userData.material = material;
  return group;
}

function addGifts(pivot: THREE.Group, interactive: boolean): GiftBox[] {
  const gifts = [
    { id: "christmas", wrap: 0xd0123a, ribbon: 0xffd56a },
    { id: "coupon", wrap: 0x2f6bff, ribbon: 0xfff4e4 },
    { id: "later", wrap: 0x1fa85a, ribbon: 0xff4d6a },
  ];
  const specs = [
    { x: -0.55, z: 0.72, w: 0.38, h: 0.28, d: 0.32 },
    { x: 0.58, z: 0.62, w: 0.32, h: 0.24, d: 0.28 },
    { x: 0.08, z: 0.95, w: 0.24, h: 0.18, d: 0.22 },
  ];
  const sparkDirs = [
    [-0.7, 0.9, 0.25],
    [0.65, 1, -0.15],
    [-0.15, 1.15, 0.45],
    [0.35, 0.75, -0.55],
    [-0.55, 0.7, -0.35],
    [0.8, 0.85, 0.3],
  ];
  return specs.map((spec, index) => {
    const wrap = new THREE.MeshStandardMaterial({ color: gifts[index].wrap, roughness: 0.55 });
    const ribbon = new THREE.MeshStandardMaterial({ color: gifts[index].ribbon, roughness: 0.4, metalness: 0.08 });
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xffe14a, roughness: 0.35, metalness: 0.2, emissive: 0xffc107, emissiveIntensity: 0.25 });
    const bodyH = spec.h * 0.74;
    const lidH = spec.h - bodyH;
    const body = new THREE.Mesh(new THREE.BoxGeometry(spec.w, bodyH, spec.d), wrap);
    body.position.y = bodyH / 2;
    const bandA = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.14, bodyH + 0.004, spec.d + 0.012), ribbon);
    bandA.position.y = bodyH / 2;
    const bandB = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.012, bodyH + 0.004, spec.d * 0.14), ribbon);
    bandB.position.y = bodyH / 2;
    const lid = new THREE.Group();
    lid.position.set(-spec.w / 2, bodyH, 0);
    const lidBox = new THREE.Mesh(new THREE.BoxGeometry(spec.w, lidH, spec.d), wrap);
    lidBox.position.set(spec.w / 2, lidH / 2, 0);
    const lidBand = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.012, lidH + 0.008, spec.d * 0.14), ribbon);
    lidBand.position.set(spec.w / 2, lidH / 2, 0);
    const bow = new THREE.Mesh(new THREE.SphereGeometry(spec.w * 0.09, 8, 6), bowMat);
    bow.position.set(spec.w / 2, lidH + spec.w * 0.04, 0);
    lid.add(lidBox, lidBand, bow);
    const sparks = sparkDirs.map((dir) => {
      const material = new THREE.MeshStandardMaterial({
        color: 0xfff6d0,
        emissive: 0xf0c56a,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(spec.w * 0.035, 6, 6), material);
      mesh.scale.setScalar(0.001);
      mesh.position.y = bodyH;
      return { mesh, dir: new THREE.Vector3(dir[0], dir[1], dir[2]).normalize() };
    });
    const shake = new THREE.Group();
    shake.add(body, bandA, bandB, lid, ...sparks.map((spark) => spark.mesh));
    const root = new THREE.Group();
    root.add(shake);
    root.position.set(spec.x, 0, spec.z);
    root.rotation.y = index * 0.4;
    const id = interactive ? gifts[index].id : "";
    if (id) {
      root.traverse((child) => {
        child.userData.id = id;
      });
    }
    pivot.add(root);
    return { id, root, shake, lid, sparks, opened: false, playing: false, started: 0, onDone: null };
  });
}

function snowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);
  const fade = context.createRadialGradient(128, 128, 18, 128, 128, 124);
  fade.addColorStop(0, "rgba(255, 240, 246, 0.92)");
  fade.addColorStop(0.5, "rgba(244, 210, 224, 0.35)");
  fade.addColorStop(1, "rgba(244, 210, 224, 0)");
  context.fillStyle = fade;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

function makeEnvironment() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);
  const sky = context.createLinearGradient(0, 0, 0, 128);
  sky.addColorStop(0, "#4a2848");
  sky.addColorStop(0.42, "#241420");
  sky.addColorStop(1, "#8a4060");
  context.fillStyle = sky;
  context.fillRect(0, 0, 256, 128);
  context.fillStyle = "#ffd0e4";
  [
    [48, 78, 22],
    [150, 58, 16],
    [210, 86, 12],
    [100, 100, 18],
  ].forEach(([x, y, radius]) => {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

function nearestAngle(current: number, desired: number) {
  const tau = Math.PI * 2;
  let delta = (desired - current) % tau;
  if (delta > Math.PI) delta -= tau;
  if (delta < -Math.PI) delta += tau;
  return current + delta;
}

function easeOut(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
