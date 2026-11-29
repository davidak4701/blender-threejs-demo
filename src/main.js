import * as THREE from 'three';
import './style.css';

const stage = document.querySelector('#stage');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101d2a');
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);
document.querySelector('.stage-loading')?.remove();

scene.add(new THREE.HemisphereLight(0xffffff, 0x203345, 2.2));
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(4, 7, 6);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0x75e6c4, 18, 20);
rimLight.position.set(-4, 2, 3);
scene.add(rimLight);

const cubeGeometry = new THREE.BoxGeometry(1.55, 1.55, 1.55);
const cubeMaterial = new THREE.MeshStandardMaterial({ color: 0x75e6c4, roughness: 0.3, metalness: 0.08 });
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
scene.add(cube);

const gridGeometry = new THREE.BoxGeometry(0.2, 0.3, 0.1);
const gridMaterial = new THREE.MeshStandardMaterial({ color: 0x75e6c4, roughness: 0.7, metalness: 0.05 });
const tiles = new THREE.InstancedMesh(gridGeometry, gridMaterial, 40 * 25);
const matrix = new THREE.Matrix4();
for (let i = 0; i < 40 * 25; i += 1) {
  const column = i % 40;
  const row = Math.floor(i / 40);
  matrix.setPosition((column - 19.5) * 0.24, 0.15, (row - 12) * 0.35);
  tiles.setMatrixAt(i, matrix);
}
tiles.instanceMatrix.needsUpdate = true;
tiles.computeBoundingSphere();
tiles.visible = false;
scene.add(tiles);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x0d1823, roughness: 1 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.04;
scene.add(floor);

let activeExample = 'cube';
let paused = false;
let speed = 1;
let azimuth = 0.62;
let elevation = 0.34;
let distance = 5.2;
let pointer = null;
const clock = new THREE.Clock();
const tempColor = new THREE.Color();

const cubeSource = `import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101827');
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(3, 2, 4);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.querySelector('#app').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
keyLight.position.set(4, 6, 5);
scene.add(keyLight);

const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0x44aaff, roughness: 0.45 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.008;
  cube.rotation.y += 0.012;
  renderer.render(scene, camera);
}
animate();`;

const gridSource = `import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101827');
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(13, 12, 17);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.querySelector('#app').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2));

const columns = 40;
const rows = 25;
const count = columns * rows;
const geometry = new THREE.BoxGeometry(0.2, 0.3, 0.1);
const material = new THREE.MeshStandardMaterial({ color: 0xf5f5dc, roughness: 0.7 });
const tiles = new THREE.InstancedMesh(geometry, material, count);
const matrix = new THREE.Matrix4();

for (let i = 0; i < count; i += 1) {
  const column = i % columns;
  const row = Math.floor(i / columns);
  const x = (column - (columns - 1) / 2) * 0.24;
  const z = (row - (rows - 1) / 2) * 0.35;
  matrix.setPosition(x, 0.15, z);
  tiles.setMatrixAt(i, matrix);
}

tiles.instanceMatrix.needsUpdate = true;
tiles.computeBoundingSphere();
scene.add(tiles);

function animate() {
  requestAnimationFrame(animate);
  tiles.rotation.y += 0.001;
  renderer.render(scene, camera);
}
animate();`;

const $ = (selector) => document.querySelector(selector);
const codeBlock = $('#code-block');
function updateUI() {
  const isCube = activeExample === 'cube';
  cube.visible = isCube;
  tiles.visible = !isCube;
  $('#scene-label').textContent = isCube ? 'EXAMPLE 01 / CUBE' : 'EXAMPLE 02 / INSTANCEDMESH';
  $('#count-label').textContent = isCube ? '1 個物件' : '1,000 個 instance';
  $('#example-title').textContent = isCube ? '先讓一個立方體跑起來' : '用一份幾何排出 1,000 個 instance';
  $('#example-description').textContent = isCube ? 'Scene 放置物件，Camera 決定觀看角度，Renderer 把結果畫到畫布。這個最小範例不需要任何模型檔，幾何直接由 JavaScript 建立。' : 'InstancedMesh 讓相同的幾何和材質共享資源。40 × 25 的排列示範如何用矩陣快速設定每個 instance 的位置。';
  $('#stat-objects').textContent = isCube ? '01' : '1K';
  $('#stat-geometry').textContent = isCube ? 'BOX' : 'INSTANCED';
  $('#stat-drawcalls').textContent = isCube ? '01' : '01';
  $('#code-title').textContent = isCube ? 'src/main.js · 旋轉立方體' : 'src/main.js · 40 × 25 InstancedMesh';
  codeBlock.textContent = isCube ? cubeSource : gridSource;
  document.querySelectorAll('.chapter-tab').forEach((tab) => {
    const selected = tab.dataset.example === activeExample;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
  });
}

document.querySelectorAll('.chapter-tab').forEach((tab) => tab.addEventListener('click', () => { activeExample = tab.dataset.example; updateUI(); }));
$('#color-picker').addEventListener('input', (event) => { tempColor.set(event.target.value); cubeMaterial.color.copy(tempColor); gridMaterial.color.copy(tempColor); });
$('#speed-range').addEventListener('input', (event) => { speed = Number(event.target.value); $('#speed-value').textContent = `${speed.toFixed(1)}×`; });
$('#pause-button').addEventListener('click', () => { paused = !paused; $('#pause-button').innerHTML = paused ? '▶&nbsp; 播放' : 'Ⅱ&nbsp; 暫停'; });
$('#reset-button').addEventListener('click', () => { azimuth = 0.62; elevation = 0.34; distance = activeExample === 'cube' ? 5.2 : 8.8; });
$('#copy-button').addEventListener('click', async () => { await navigator.clipboard?.writeText(codeBlock.textContent); const button = $('#copy-button'); button.textContent = '已複製 ✓'; setTimeout(() => { button.textContent = '複製程式碼'; }, 1400); });

renderer.domElement.addEventListener('pointerdown', (event) => { pointer = { x: event.clientX, y: event.clientY }; renderer.domElement.setPointerCapture(event.pointerId); });
renderer.domElement.addEventListener('pointermove', (event) => { if (!pointer) return; azimuth -= (event.clientX - pointer.x) * 0.008; elevation = THREE.MathUtils.clamp(elevation + (event.clientY - pointer.y) * 0.006, -0.9, 1.2); pointer = { x: event.clientX, y: event.clientY }; });
renderer.domElement.addEventListener('pointerup', () => { pointer = null; });
renderer.domElement.addEventListener('wheel', (event) => { event.preventDefault(); distance = THREE.MathUtils.clamp(distance + event.deltaY * 0.006, 2.2, 16); }, { passive: false });
function resize() { const width = stage.clientWidth; const height = stage.clientHeight; camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); }
window.addEventListener('resize', resize); resize(); updateUI();
function animate() { requestAnimationFrame(animate); const delta = clock.getDelta(); if (!paused) { cube.rotation.x += delta * 0.8 * speed; cube.rotation.y += delta * 1.2 * speed; tiles.rotation.y += delta * 0.14 * speed; } const targetDistance = activeExample === 'cube' ? distance : Math.max(distance, 8.3); camera.position.set(Math.cos(azimuth) * Math.cos(elevation) * targetDistance, Math.sin(elevation) * targetDistance, Math.sin(azimuth) * Math.cos(elevation) * targetDistance); camera.lookAt(0, activeExample === 'cube' ? 0 : 0.05, 0); renderer.render(scene, camera); }
animate();
