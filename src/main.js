import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const canvas = document.querySelector("#c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.0));
const dir = new THREE.DirectionalLight(0xffffff, 1.1);
dir.position.set(3, 5, 2);
scene.add(dir);

window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

let cat = null;

const loader = new GLTFLoader();
loader.load(
  "/fatcat.glb",
  (gltf) => {
    cat = gltf.scene;
    scene.add(cat);

    // 让模型以自身包围盒为基准居中（更稳）
    const box = new THREE.Box3().setFromObject(cat);
    const center = box.getCenter(new THREE.Vector3());
    cat.position.sub(center);

    // 固定一个稳定镜头（你可以后面微调 3.8 这个距离）
    camera.position.set(0, 0.95, 4.6);
camera.lookAt(0, 0.10, 0);
  },
  undefined,
  (err) => console.error("模型加载失败：", err)
);

function animate() {
  requestAnimationFrame(animate);

  // 呼吸 + 微转头
  if (cat) {
    const t = performance.now() * 0.001;
    cat.rotation.y = Math.sin(t * 0.25) * 0.25;
    cat.position.y = Math.sin(t * 2.0) * 0.03;
  }

  renderer.render(scene, camera);
}

animate();

