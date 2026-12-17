import * as THREE from "three";
import type { Ornament, SceneView } from "./types";

interface CakeOptions {
  ornaments: Ornament[];
  onPick: (id: string) => void;
  label: HTMLElement | null;
}

interface CakeEntry {
  id: string;
  label: string;
  angle: number;
  holder: THREE.Group;
  ring: THREE.Mesh;
  pip: THREE.Mesh;
  opened: boolean;
}

export function createCakeView(canvas: HTMLCanvasElement, options: CakeOptions): SceneView {
  const ornaments = options.ornaments;
  const onPick = options.onPick;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finale = ornaments.find((ornament) => ornament.kind === "star");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(0.12, 2.05, 5.2);
  camera.lookAt(0, 0.72, 0);

  scene.add(new THREE.AmbientLight(0xffe4d4, 0.55));
  const key = new THREE.DirectionalLight(0xfff1df, 1.25);
  key.position.set(-2.4, 4.8, 3.4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xf0b0c0, 0.35);
  fill.position.set(3.2, 2.2, 1.6);
  scene.add(fill);

  const rig = new THREE.Group();
  const pivot = new THREE.Group();
  rig.add(pivot);
  scene.add(rig);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.7, 48),
    new THREE.MeshBasicMaterial({ map: softDisc("rgba(40, 16, 18, 0.45)", "rgba(40, 16, 18, 0)"), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.001;
  pivot.add(shadow);

  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf7f2ea, roughness: 0.42, metalness: 0.12 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe7c27a, metalness: 0.72, roughness: 0.28 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.08, 56), plateMat);
  plate.position.y = 0.04;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.035, 8, 56), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  pivot.add(plate, rim);

  addTier(pivot, { radius: 1.12, height: 0.5, y: 0.33, side: 0xf0c7b4, top: 0xfff7f1 });
  addTier(pivot, { radius: 0.82, height: 0.4, y: 0.78, side: 0xf6d5dc, top: 0xfff8f4 });
  addTier(pivot, { radius: 0.52, height: 0.32, y: 1.14, side: 0xf3c3cf, top: 0xfff6f2 });
  addBerries(pivot, gold);

  const waxColors: Record<string, number> = {
    ruby: 0xd24b5c,
    gold: 0xe0b44e,
    emerald: 0x2f9d68,
    sapphire: 0x3d72d4,
    blush: 0xe08aa6,
    ice: 0xd5e4ee,
    amber: 0xe0963c,
  };
  const waxGeo = new THREE.CylinderGeometry(0.038, 0.042, 0.34, 12);
  const flameGeo = new THREE.ConeGeometry(0.042, 0.12, 8);
  const ringGeo = new THREE.TorusGeometry(0.09, 0.01, 8, 20);
  const topY = 1.3;
  const entries: CakeEntry[] = [];
  const flames: THREE.Mesh[] = [];

  ornaments
    .filter((ornament) => ornament.kind !== "star")
    .forEach((ornament, index, list) => {
      const angle = (index / list.length) * Math.PI * 2 - Math.PI / 2;
      const radius = 0.3;
      const color = waxColors[ornament.color] || 0xe0b44e;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(angle) * radius, topY, Math.cos(angle) * radius);
      const wax = new THREE.Mesh(
        waxGeo,
        new THREE.MeshStandardMaterial({ color, roughness: 0.45 }),
      );
      wax.position.y = 0.17;
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb03a });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.y = 0.4;
      flame.userData.phase = index * 0.8;
      const ring = new THREE.Mesh(ringGeo, gold);
      ring.position.y = 0.17;
      ring.rotation.x = Math.PI / 2;
      ring.visible = false;
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), gold);
      pip.position.y = 0.02;
      pip.visible = false;
      holder.add(wax, flame, ring, pip);
      holder.traverse((child: THREE.Object3D) => {
        child.userData.id = ornament.id;
      });
      pivot.add(holder);
      entries.push({ id: ornament.id, label: ornament.label, angle, holder, ring, pip, opened: false });
      flames.push(flame);
    });

  const wish = new THREE.Group();
  wish.position.y = topY;
  const wishWax = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.054, 0.5, 12),
    new THREE.MeshStandardMaterial({ color: 0xf3e2a8, roughness: 0.4 }),
  );
  wishWax.position.y = 0.25;
  const wishFlameMat = new THREE.MeshBasicMaterial({ color: 0xffd56a });
  const wishFlame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), wishFlameMat);
  wishFlame.position.y = 0.58;
  const wishRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 24), gold);
  wishRing.rotation.x = Math.PI / 2;
  wishRing.position.y = 0.25;
  wishRing.visible = false;
  wish.add(wishWax, wishFlame, wishRing);
  wish.traverse((child: THREE.Object3D) => {
    child.userData.id = finale ? finale.id : "wish";
  });
  pivot.add(wish);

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
    rig.rotation.x = clamp(rig.rotation.x + dy * 0.0022, -0.45, 0.2);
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
    const id = hits[0] && hits[0].object.userData.id;
    if (id) onPick(id);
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

    flames.forEach((flame) => {
      const flicker = 0.75 + Math.sin(time * 7 + flame.userData.phase) * 0.25;
      flame.scale.setScalar(flicker);
    });
    const wishScale = starReady ? 1.05 + Math.sin(time * 4) * 0.12 : 0.72 + Math.sin(time * 3) * 0.06;
    wishFlame.scale.setScalar(wishScale);
    wishRing.visible = currentId === (finale && finale.id);

    let closest: CakeEntry | null = null;
    let closestZ = -Infinity;
    entries.forEach((entry) => {
      entry.holder.getWorldPosition(world);
      const facing = entry.id === currentId;
      const scale = facing ? 1.16 : 1;
      entry.holder.scale.lerp(tempScale(scale), 1 - Math.pow(0.001, delta));
      entry.ring.visible = facing;
      entry.pip.visible = entry.opened && !facing;
      if (world.z > closestZ) {
        closestZ = world.z;
        closest = entry;
      }
    });

    const showFinale = finale && currentId === finale.id;
    const front = showFinale ? { id: finale.id, label: finale.label, holder: wish } : closest;
    if (label && front && front.id !== frontId) {
      frontId = front.id;
      label.textContent = front.label;
    }
    if (label && front) {
      front.holder.getWorldPosition(world);
      world.project(camera);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      label.hidden = false;
      label.style.left = `${(world.x * 0.5 + 0.5) * width}px`;
      label.style.top = `${(-world.y * 0.5 + 0.5) * height}px`;
    }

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
        spin = null;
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
    },
    setOpened(ids) {
      entries.forEach((entry) => {
        entry.opened = ids.has(entry.id);
      });
    },
    setStarReady(ready) {
      starReady = ready;
    },
    openGift(_id, done) {
      done();
    },
    starClientPosition() {
      wishFlame.getWorldPosition(world);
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
      renderer.dispose();
    },
  };
}

function addTier(parent: THREE.Group, spec: { radius: number; height: number; y: number; side: number; top: number }) {
  const side = new THREE.MeshStandardMaterial({ color: spec.side, roughness: 0.78 });
  const top = new THREE.MeshStandardMaterial({ color: spec.top, roughness: 0.58 });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(spec.radius, spec.radius * 0.98, spec.height, 48), [side, top, side]);
  mesh.position.y = spec.y;
  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(spec.radius * 0.97, spec.radius * 0.045, 8, 40),
    top,
  );
  lip.rotation.x = Math.PI / 2;
  lip.position.y = spec.y + spec.height / 2 - 0.01;
  parent.add(mesh, lip);
}

function addBerries(parent: THREE.Group, gold: THREE.Material) {
  const berry = new THREE.MeshStandardMaterial({ color: 0xb4334a, roughness: 0.45 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x2f6b45, roughness: 0.7 });
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    const group = new THREE.Group();
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), berry);
    const sprig = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), leaf);
    sprig.position.set(0.05, 0.03, 0);
    group.add(fruit, sprig);
    group.position.set(Math.sin(angle) * 0.84, 0.98, Math.cos(angle) * 0.84);
    parent.add(group);
  }
  for (let i = 0; i < 8; i += 1) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), gold);
    const angle = (i / 8) * Math.PI * 2 + 0.3;
    dot.position.set(Math.sin(angle) * 1.05, 0.58, Math.cos(angle) * 1.05);
    parent.add(dot);
  }
}

function softDisc(inner: string, outer: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);
  const fade = context.createRadialGradient(128, 128, 20, 128, 128, 120);
  fade.addColorStop(0, inner);
  fade.addColorStop(1, outer);
  context.fillStyle = fade;
  context.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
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
