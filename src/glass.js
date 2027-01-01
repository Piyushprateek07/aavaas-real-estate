import * as THREE from 'three';
import gsap from 'gsap';

export function createGlassCard(stage, viewport) {
  const card = stage.querySelector('.glass-card');
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return { setImage() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewport.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 1, -1, 0.1, 20);
  camera.position.z = 5;
  const material = new THREE.MeshBasicMaterial({ transparent: false });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  scene.add(photo);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xb9d5df, transparent: true, opacity: 0.055,
    roughness: 0.12, metalness: 0.15, depthWrite: false
  });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.045), glassMaterial);
  glass.position.z = 0.04;
  scene.add(glass);
  scene.add(new THREE.AmbientLight(0xffffff, 2));
  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(-3, 4, 5);
  scene.add(light);
  let aspect = 1;
  let texture;
  let request = 0;
  function render() { renderer.render(scene, camera); }
  function fit() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    aspect = width / height;
    renderer.setSize(width, height, false);
    camera.left = -aspect; camera.right = aspect;
    camera.updateProjectionMatrix();
    photo.scale.set(aspect * 2, 2, 1);
    glass.scale.set(aspect * 2, 2, 1);
    if (texture?.image) {
      const imageAspect = texture.image.width / texture.image.height;
      const x = Math.min(1, aspect / imageAspect);
      const y = Math.min(1, imageAspect / aspect);
      texture.repeat.set(x, y);
      texture.offset.set((1 - x) / 2, (1 - y) / 2);
    }
    render();
  }
  new ResizeObserver(fit).observe(viewport);
  fit();
  const loader = new THREE.TextureLoader();
  function setImage(url) {
    const current = ++request;
    viewport.classList.remove('canvas-ready');
    loader.load(url, loaded => {
      if (current !== request) { loaded.dispose(); return; }
      texture?.dispose();
      texture = loaded;
      texture.colorSpace = THREE.SRGBColorSpace;
      material.map = texture;
      material.needsUpdate = true;
      fit();
      viewport.classList.add('canvas-ready');
    }, undefined, () => viewport.classList.remove('canvas-ready'));
  }
  if (!reduced) {
    const rotateX = gsap.quickTo(card, 'rotationX', { duration: 0.55, ease: 'power2.out' });
    const rotateY = gsap.quickTo(card, 'rotationY', { duration: 0.55, ease: 'power2.out' });
    stage.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      rotateX(-((event.clientY - rect.top) / rect.height - 0.5) * 8);
      rotateY(((event.clientX - rect.left) / rect.width - 0.5) * 10);
    });
    stage.addEventListener('pointerleave', () => { rotateX(0); rotateY(0); });
  }
  return { setImage };
}
