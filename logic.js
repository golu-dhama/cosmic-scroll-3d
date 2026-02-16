import * as THREE from "three";

const isMobile =
  /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  window.innerWidth < 768;


const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050510);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 0, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
container.appendChild(renderer.domElement);


const particlesGeometry = new THREE.BufferGeometry();
const count = isMobile ? 3000 : 8000; // fewer particles on mobile

const positions = new Float32Array(count * 3);
const colors = new Float32Array(count * 3);
const color = new THREE.Color();

for (let i = 0; i < count; i++) {
  const radius = 15 + Math.random() * 15;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(Math.random() * 2 - 1);

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.sin(phi) * Math.sin(theta);
  const z = radius * Math.cos(phi);

  positions[i * 3] = x;
  positions[i * 3 + 1] = y;
  positions[i * 3 + 2] = z;

  const hue = 0.6 + (y / 30) * 0.4;
  color.setHSL(hue, 0.8, 0.5 + Math.random() * 0.5);

  colors[i * 3] = color.r;
  colors[i * 3 + 1] = color.g;
  colors[i * 3 + 2] = color.b;
}

particlesGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3),
);
particlesGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

const particlesMaterial = new THREE.PointsMaterial({
  size: isMobile ? 0.15 : 0.2,
  vertexColors: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  transparent: true,
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);


const starTexture = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.arc(16, 16, 16, 0, 2 * Math.PI);
  ctx.fill();
  ctx.globalCompositeOperation = "source-atop";
  ctx.filter = "blur(4px)";
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.arc(16, 16, 16, 0, 2 * Math.PI);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
})();

const spriteMaterial = new THREE.SpriteMaterial({
  map: starTexture,
  color: 0xaaccff,
  blending: THREE.AdditiveBlending,
});
const spriteCount = isMobile ? 20 : 50;
for (let i = 0; i < spriteCount; i++) {
  const sprite = new THREE.Sprite(spriteMaterial);
  const r = 25 + Math.random() * 20;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(Math.random() * 2 - 1);
  sprite.position.set(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi),
  );
  sprite.scale.set(0.8, 0.8, 1);
  scene.add(sprite);
}


const glowGeometry = new THREE.SphereGeometry(2, 32, 32);
const glowMaterial = new THREE.MeshBasicMaterial({
  color: 0x335588,
  transparent: true,
  opacity: 0.1,
});
const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
scene.add(glowSphere);


let targetCameraZ = 20;
let currentCameraZ = 20;

window.addEventListener(
  "scroll",
  () => {
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const scrollPercent = Math.min(1, window.scrollY / maxScroll);
    targetCameraZ = 20 - scrollPercent * 40; // range 20 to -20
  },
  { passive: true },
);


window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


const sections = document.querySelectorAll("section");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      } else {
        entry.target.classList.remove("visible"); // optional
      }
    });
  },
  { threshold: 0.2, rootMargin: "0px" },
);
sections.forEach((section) => observer.observe(section));


window.addEventListener(
  "scroll",
  () => {
    const hint = document.getElementById("scroll-hint");
    if (window.scrollY > 10) {
      hint.style.opacity = "0";
      hint.style.transition = "opacity 0.5s";
    } else {
      hint.style.opacity = "1";
    }
  },
  { passive: true },
);


let clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  currentCameraZ += (targetCameraZ - currentCameraZ) * 0.08;
  camera.position.z = currentCameraZ;

 
  particlesMesh.rotation.y += 0.0003;
  particlesMesh.rotation.x += 0.0001;

  renderer.render(scene, camera);
}

animate();


renderer.info.autoReset = true;
if (!renderer.capabilities.isWebGL2) {
  document.body.classList.add("no-webgl");
}
