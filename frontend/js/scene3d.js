/**
 * BROCODE Digital — Bespoke Interactive 3D Hero Centerpiece (Three.js WebGL)
 * --------------------------------------------------------------------------
 * Concept: "The BROCODE Engineering Monolith"
 *   - Procedural dark studio PMREM environment map for realistic liquid-chrome
 *     reflections (electric purple, electric blue & crisp softbox rim strips)
 *   - Sculpted 3D extruded chrome code brackets (`<` and `>`) + glowing core `/`
 *   - Interconnected machined titanium truss lattice & connector spheres
 *   - Orbiting precision gyroscope arcs with subtle signal nodes
 *   - Soft studio contact shadow plane & subtle bokeh particle dust (110 pts)
 *   - Entrance dolly-in animation, mouse parallax, click-drag orbit & scroll glide
 *   - Full WebGL resource disposal & automatic lightweight mobile fallback
 */

const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch (_) {
    return false;
  }
}

function createStudioEnvMap(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x05060a);

  const addPanel = (color, intensity, w, h, pos, lookAt) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Crisp overhead white softbox key
  addPanel(0xffffff, 4.2, 8, 2.2, [0, 7, 3], [0, 0, 0]);
  // Electric purple left strip
  addPanel(0x8b5cf6, 4.8, 3.2, 9, [-7, 1.5, 2], [0, 0, 0]);
  // Electric blue right strip
  addPanel(0x3b82f6, 4.6, 3.2, 9, [7, -1.0, 2.2], [0, 0, 0]);
  // Subtle cool-white rear rim for edge separation
  addPanel(0xe0e7ff, 3.0, 10, 1.6, [0, 2.5, -7], [0, 0, 0]);
  // Soft violet floor bounce
  addPanel(0x4c1d95, 1.4, 12, 12, [0, -6, 0], [0, 0, 0]);

  const target = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();
  return target;
}

function createSoftParticleTexture(THREE) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.28, "rgba(216,180,254,0.8)");
  g.addColorStop(0.65, "rgba(96,165,250,0.22)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createShadowTexture(THREE) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(88, 28, 135, 0.34)");
  g.addColorStop(0.42, "rgba(30, 58, 138, 0.16)");
  g.addColorStop(0.75, "rgba(0, 0, 0, 0.08)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function buildBracketGeometry(THREE) {
  const shape = new THREE.Shape();
  shape.moveTo(0.42, 1.38);
  shape.lineTo(0.86, 1.38);
  shape.lineTo(-0.22, 0);
  shape.lineTo(0.86, -1.38);
  shape.lineTo(0.42, -1.38);
  shape.lineTo(-0.68, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.065,
    bevelSegments: 5,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

function createStrut(THREE, a, b, radius, material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 12);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}

export async function initHero3D(containerId = "hero3dCanvasWrap") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const fallback = document.getElementById("hero3dFallback");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmallMobile = window.innerWidth < 720;
  const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;

  if (reducedMotion || isSmallMobile || lowCores || !supportsWebGL()) {
    container.dataset.mode = "fallback";
    return;
  }

  let THREE;
  try {
    THREE = await import(THREE_CDN);
  } catch (_) {
    container.dataset.mode = "fallback";
    return;
  }

  const getCamZ = (w) => {
    if (w < 960) return 11.2;
    if (w < 1200) return 10.7;
    return 10.2;
  };

  let width = container.clientWidth || 640;
  let height = container.clientHeight || 640;
  let baseCamZ = getCamZ(window.innerWidth);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 0.1, baseCamZ + 2.1); // Starts slightly pulled back for entrance dolly

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.domElement.className = "hero-3d-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);

  // Realistic liquid-chrome reflections from procedural studio environment
  const envTarget = createStudioEnvMap(THREE, renderer);
  scene.environment = envTarget.texture;

  // Studio Lighting Rig
  const ambient = new THREE.AmbientLight(0x8b95b5, 0.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(4, 6, 6);
  scene.add(keyLight);

  const purpleLight = new THREE.PointLight(0x8b5cf6, 22, 18, 1.5);
  purpleLight.position.set(-3.6, 1.8, 2.8);
  scene.add(purpleLight);

  const blueLight = new THREE.PointLight(0x3b82f6, 22, 18, 1.5);
  blueLight.position.set(3.6, -1.6, 2.8);
  scene.add(blueLight);

  // Shared High-Craft Materials
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2f4,
    metalness: 0.98,
    roughness: 0.11,
    envMapIntensity: 1.6,
  });

  const darkChromeMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e2e,
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.4,
  });

  const accentSlashMat = new THREE.MeshStandardMaterial({
    color: 0xc4b5fd,
    metalness: 0.72,
    roughness: 0.15,
    emissive: 0x6d28d9,
    emissiveIntensity: 0.85,
    envMapIntensity: 1.35,
  });

  const strutMat = new THREE.MeshStandardMaterial({
    color: 0x7c859e,
    metalness: 0.92,
    roughness: 0.24,
    envMapIntensity: 1.25,
  });

  const glassHaloMat = new THREE.MeshPhysicalMaterial({
    color: 0xc7d2fe,
    metalness: 0.06,
    roughness: 0.06,
    transmission: 0.65,
    transparent: true,
    opacity: 0.28,
    ior: 1.5,
    thickness: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const nodePurpleMat = new THREE.MeshStandardMaterial({
    color: 0xc4b5fd,
    emissive: 0x8b5cf6,
    emissiveIntensity: 1.6,
    metalness: 0.4,
    roughness: 0.2,
  });

  const nodeBlueMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.6,
    metalness: 0.4,
    roughness: 0.2,
  });

  // Root Sculpture Group
  const sculpture = new THREE.Group();
  sculpture.scale.setScalar(0.8);
  scene.add(sculpture);

  // 1. Iconic Sculpted Chrome Code Brackets (`<` and `>`)
  const bracketGeo = buildBracketGeometry(THREE);
  const leftBracket = new THREE.Mesh(bracketGeo, chromeMat);
  leftBracket.position.set(-1.12, 0, 0.12);
  leftBracket.rotation.y = 0.28;
  sculpture.add(leftBracket);

  const rightBracket = new THREE.Mesh(bracketGeo, chromeMat);
  rightBracket.position.set(1.12, 0, -0.12);
  rightBracket.rotation.y = Math.PI - 0.28;
  sculpture.add(rightBracket);

  // 2. Central Inclined Code Slash (`/`) — Purple-Core Chrome Bar
  const slashGroup = new THREE.Group();
  const slashGeo = new THREE.BoxGeometry(0.24, 2.75, 0.28);
  const slashMesh = new THREE.Mesh(slashGeo, accentSlashMat);
  slashGroup.add(slashMesh);

  // Thin obsidian-chrome outer collar ribs around the slash
  const collarGeo = new THREE.BoxGeometry(0.36, 0.16, 0.4);
  const collarTop = new THREE.Mesh(collarGeo, darkChromeMat);
  collarTop.position.y = 0.72;
  const collarBot = new THREE.Mesh(collarGeo, darkChromeMat);
  collarBot.position.y = -0.72;
  slashGroup.add(collarTop, collarBot);
  slashGroup.rotation.z = -0.34;
  sculpture.add(slashGroup);

  // 3. Interconnected Geometric Lattice (Vertices + Machined Struts + Nodes)
  const latticeGroup = new THREE.Group();
  const r = 2.15;
  const vertices = [
    new THREE.Vector3(0, r * 0.92, 0),
    new THREE.Vector3(0, -r * 0.92, 0),
    new THREE.Vector3(r * 0.88, 0.36, r * 0.34),
    new THREE.Vector3(-r * 0.88, -0.36, -r * 0.34),
    new THREE.Vector3(-r * 0.56, 0.48, r * 0.72),
    new THREE.Vector3(r * 0.56, -0.48, -r * 0.72),
    new THREE.Vector3(r * 0.24, 0.52, -r * 0.86),
    new THREE.Vector3(-r * 0.24, -0.52, r * 0.86),
  ];

  const edges = [
    [0, 2], [0, 4], [0, 6],
    [1, 3], [1, 5], [1, 7],
    [2, 4], [4, 7], [7, 3], [3, 5], [5, 6], [6, 2],
    [2, 5], [4, 3], [6, 7],
  ];

  const jointGeo = new THREE.OctahedronGeometry(0.085, 1);
  vertices.forEach((v, idx) => {
    const joint = new THREE.Mesh(jointGeo, idx % 2 === 0 ? nodePurpleMat : nodeBlueMat);
    joint.position.copy(v);
    latticeGroup.add(joint);
  });

  edges.forEach(([i, j]) => {
    latticeGroup.add(createStrut(THREE, vertices[i], vertices[j], 0.011, strutMat));
  });
  sculpture.add(latticeGroup);

  // 4. Translucent Glass Faceted Octahedral Core Accent
  const coreCage = new THREE.Mesh(new THREE.OctahedronGeometry(0.86, 0), glassHaloMat);
  coreCage.rotation.y = Math.PI / 4;
  sculpture.add(coreCage);

  // 5. Concentric Precision Gyroscope Rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.016, 16, 140), darkChromeMat);
  ring1.rotation.x = Math.PI * 0.38;
  ring1.rotation.y = Math.PI * 0.14;
  sculpture.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.74, 0.01, 16, 140), chromeMat);
  ring2.rotation.x = -Math.PI * 0.26;
  ring2.rotation.z = Math.PI * 0.18;
  sculpture.add(ring2);

  // Orbiting signal nodes
  const orbNodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
  const orbA = new THREE.Mesh(orbNodeGeo, nodePurpleMat);
  orbA.position.set(2.42, 0, 0);
  ring1.add(orbA);

  const orbB = new THREE.Mesh(orbNodeGeo, nodeBlueMat);
  orbB.position.set(-2.74, 0, 0);
  ring2.add(orbB);

  // 6. Soft Contact Shadow Plane beneath the sculpture
  const shadowTex = createShadowTexture(THREE);
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -2.38;
  scene.add(shadowPlane);

  // 7. Subtle Ambient Bokeh Particle Dust (110 pts — lightweight)
  const particleTex = createSoftParticleTexture(THREE);
  const particleCount = 110;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const dist = 2.9 + Math.random() * 2.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = dist * Math.cos(phi);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    map: particleTex,
    size: 0.085,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Reveal WebGL canvas & hide static fallback cleanly
  container.dataset.mode = "webgl";
  if (fallback) fallback.classList.add("is-hidden");

  // Pointer parallax + drag rotation + scroll depth
  let targetRotX = 0;
  let targetRotY = 0;
  let dragX = 0;
  let dragY = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let scrollProgress = 0;

  const onPointerMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetRotY = nx * 0.42;
    targetRotX = ny * 0.24;
    if (isDragging) {
      dragY += (e.clientX - lastX) * 0.0085;
      dragX += (e.clientY - lastY) * 0.0065;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  };

  const onPointerDown = (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    container.style.cursor = "grabbing";
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    isDragging = false;
    container.style.cursor = "grab";
  };

  const onScroll = () => {
    const h = window.innerHeight || 1;
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / h));
  };

  const onResize = () => {
    width = container.clientWidth || 640;
    height = container.clientHeight || 640;
    baseCamZ = getCamZ(window.innerWidth);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  container.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });

  // Pause rendering when scrolled away or tab hidden
  let inView = true;
  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    io.observe(container);
  }

  const clock = new THREE.Clock();
  let rafId = null;

  function easeOutExpo(x) {
    return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  }

  function animate() {
    rafId = window.requestAnimationFrame(animate);
    if (!inView || document.hidden) return;

    const t = clock.getElapsedTime();
    const intro = easeOutExpo(Math.min(1, t / 1.4));

    // Smooth entrance scale & camera dolly + scroll pullback
    const currentScale = 0.82 + 0.18 * intro - scrollProgress * 0.1;
    sculpture.scale.setScalar(currentScale);

    const desiredCamZ = baseCamZ + (1 - intro) * 1.9 + scrollProgress * 1.65;
    camera.position.z += (desiredCamZ - camera.position.z) * 0.08;
    camera.position.y += (0.1 - scrollProgress * 0.45 - camera.position.y) * 0.08;

    // Gentle auto rotation + pointer parallax + drag + scroll tilt
    const desiredY = targetRotY + dragY + t * 0.18 + scrollProgress * 0.5;
    const desiredX = targetRotX + dragX + Math.sin(t * 0.36) * 0.08 - scrollProgress * 0.22;
    sculpture.rotation.y += (desiredY - sculpture.rotation.y) * 0.05;
    sculpture.rotation.x += (desiredX - sculpture.rotation.x) * 0.05;
    sculpture.position.y = Math.sin(t * 0.9) * 0.11;

    // Subtle counter-motion across internal engineering layers
    latticeGroup.rotation.y = -t * 0.14;
    latticeGroup.rotation.z = Math.sin(t * 0.28) * 0.1;
    coreCage.rotation.x = t * 0.25;
    coreCage.rotation.y = -t * 0.22;
    slashGroup.rotation.y = Math.sin(t * 0.7) * 0.12;
    ring1.rotation.z = t * 0.3;
    ring2.rotation.y = -t * 0.24;

    // Gentle particle field drift
    particles.rotation.y = t * 0.035;
    particles.rotation.x = Math.sin(t * 0.16) * 0.05;

    renderer.render(scene, camera);
  }

  animate();

  // Proper WebGL Resource Cleanup
  const dispose = () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (io) io.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    container.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    particleTex.dispose();
    shadowTex.dispose();
    envTarget.dispose();
    renderer.dispose();
  };

  window.addEventListener("beforeunload", dispose, { once: true });
}
