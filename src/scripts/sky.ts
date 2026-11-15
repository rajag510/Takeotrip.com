export async function startSky() {
  const canvas = document.querySelector<HTMLCanvasElement>('#globe');
  if (!canvas) return;
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.z = 3.2;
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1, 28, 20),
    new THREE.MeshBasicMaterial({ color: 0x1a1f71, wireframe: true, transparent: true, opacity: 0.45 }),
  );
  scene.add(globe);
  const dots = new THREE.BufferGeometry();
  const positions = new Float32Array(180);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (Math.random() - 0.5) * 3.2;
    positions[i + 1] = (Math.random() - 0.5) * 3.2;
    positions[i + 2] = (Math.random() - 0.5) * 1.2;
  }
  dots.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(dots, new THREE.PointsMaterial({ color: 0x2f6bff, size: 0.03 })));
  const resize = () => {
    const width = canvas.clientWidth || 280;
    const height = canvas.clientHeight || 280;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  let frame = 0;
  const loop = () => {
    frame = requestAnimationFrame(loop);
    globe.rotation.y += 0.003;
    renderer.render(scene, camera);
  };
  loop();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else loop();
  });
}
