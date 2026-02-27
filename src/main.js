import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import './style.css';

let camera, scene, renderer;
let group;

// Image configuration
const IMAGE_COUNT = 80;
const RADIUS = 600;

// Interaction variables
let targetRotationX = 0;
let targetRotationY = 0;
let targetRotationYOnMouseDown = 0;
let targetRotationXOnMouseDown = 0;
let mouseXOnMouseDown = 0;
let mouseYOnMouseDown = 0;
let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;

init();
animate();

function init() {
  const container = document.getElementById('container');

  // Camera
  camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 1, 10000);
  camera.position.z = 2500;

  // Scene
  scene = new THREE.Scene();

  // Group for the cloud
  group = new THREE.Group();
  scene.add(group);

  // Generate Cloud
  const vector = new THREE.Vector3();

  for (let i = 0; i < IMAGE_COUNT; i++) {
    // Create Element
    const element = document.createElement('div');
    element.className = 'element';

    // Image
    const img = document.createElement('img');
    // Using simple placeholder images with random IDs
    img.src = `https://picsum.photos/200/300?random=${i}`;
    element.appendChild(img);

    // CSS3D Object
    const object = new CSS3DObject(element);

    // Spherical Distribution (Fibonacci Sphere)
    const phi = Math.acos(-1 + (2 * i) / IMAGE_COUNT);
    const theta = Math.sqrt(IMAGE_COUNT * Math.PI) * phi;

    object.position.setFromSphericalCoords(RADIUS, phi, theta);

    // Look at center
    vector.copy(object.position).multiplyScalar(2);
    object.lookAt(vector);

    group.add(object);
  }

  // Renderer
  renderer = new CSS3DRenderer();
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // Event Listeners
  document.addEventListener('mousedown', onDocumentMouseDown, false);
  document.addEventListener('touchstart', onDocumentTouchStart, { passive: false });
  document.addEventListener('touchmove', onDocumentTouchMove, { passive: false });
  window.addEventListener('resize', onWindowResize, false);
}

function onDocumentMouseDown(event) {
  event.preventDefault();
  document.addEventListener('mousemove', onDocumentMouseMove, false);
  document.addEventListener('mouseup', onDocumentMouseUp, false);
  document.addEventListener('mouseout', onDocumentMouseOut, false);

  mouseXOnMouseDown = event.clientX - windowHalfX;
  mouseYOnMouseDown = event.clientY - windowHalfY;

  targetRotationYOnMouseDown = targetRotationY;
  targetRotationXOnMouseDown = targetRotationX;
}

function onDocumentMouseMove(event) {
  let mouseX = event.clientX - windowHalfX;
  let mouseY = event.clientY - windowHalfY;

  targetRotationY = targetRotationYOnMouseDown + (mouseX - mouseXOnMouseDown) * 0.002;
  targetRotationX = targetRotationXOnMouseDown + (mouseY - mouseYOnMouseDown) * 0.002;
}

function onDocumentMouseUp(event) {
  document.removeEventListener('mousemove', onDocumentMouseMove, false);
  document.removeEventListener('mouseup', onDocumentMouseUp, false);
  document.removeEventListener('mouseout', onDocumentMouseOut, false);
}

function onDocumentMouseOut(event) {
  document.removeEventListener('mousemove', onDocumentMouseMove, false);
  document.removeEventListener('mouseup', onDocumentMouseUp, false);
  document.removeEventListener('mouseout', onDocumentMouseOut, false);
}

function onDocumentTouchStart(event) {
  if (event.touches.length === 1) {
    event.preventDefault();
    mouseXOnMouseDown = event.touches[0].pageX - windowHalfX;
    mouseYOnMouseDown = event.touches[0].pageY - windowHalfY;
    targetRotationYOnMouseDown = targetRotationY;
    targetRotationXOnMouseDown = targetRotationX;
  }
}

function onDocumentTouchMove(event) {
  if (event.touches.length === 1) {
    event.preventDefault();
    let mouseX = event.touches[0].pageX - windowHalfX;
    let mouseY = event.touches[0].pageY - windowHalfY;
    targetRotationY = targetRotationYOnMouseDown + (mouseX - mouseXOnMouseDown) * 0.005;
    targetRotationX = targetRotationXOnMouseDown + (mouseY - mouseYOnMouseDown) * 0.005;
  }
}

function onWindowResize() {
  windowHalfX = window.innerWidth / 2;
  windowHalfY = window.innerHeight / 2;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  // Auto rotate slowly if not interacting (optional, but requested "rotate slowly")
  // Let's just dampen the interaction rotation

  // Apply rotation
  group.rotation.y += (targetRotationY - group.rotation.y) * 0.05;
  group.rotation.x += (targetRotationX - group.rotation.x) * 0.05;

  // Add a constant slow rotation? The user asked for "rotate slowly".
  // If we want auto-rotation, we can just increment targetRotationY slightly
  targetRotationY += 0.001;

  renderer.render(scene, camera);
}
