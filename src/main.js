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
let mixer = null;
const clock = new THREE.Clock();
// ===== 地面 =====
const groundGeo = new THREE.PlaneGeometry(30, 30);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x333333,
  roughness: 0.8,
  metalness: 0.0,
  side: THREE.DoubleSide,
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.2;      // 先抬高确认可见
scene.add(ground);

// ===== 背景颜色 =====
scene.background = new THREE.Color(0x0b1020);

// ===== 环境光 =====
scene.add(new THREE.AmbientLight(0xffffff, 0.6));

const loader = new GLTFLoader();

loader.load(
  "/fatcat_walk.glb",
  (gltf) => {
    cat = gltf.scene;          // ✅ 关键：不要再 const cat =
    scene.add(cat);

    // --- 动画：如果 glb 自带 animations，就播放第一个 ---
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(cat);
      const action = mixer.clipAction(gltf.animations[0]);
      action.play();
      console.log("animations:", gltf.animations.map(a => a.name));
    } else {
      console.log("animations: 0");
    }


cat.rotation.z = 0;

// 抬头一点点
cat.rotation.x = -0.40;
    // --- 居中 + 相机对齐（保留你原来的逻辑） ---
    cat.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(cat);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    cat.position.sub(center);
    cat.updateMatrixWorld(true);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
    cameraZ *= 1.8;

    camera.position.set(0, maxDim * 0.6, cameraZ);
    camera.near = cameraZ / 100;
    camera.far = cameraZ * 100;
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);
  },
  undefined,
  (err) => console.error("模型加载失败:", err)
);



function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  if (mixer) mixer.update(delta);

  renderer.render(scene, camera);
}

animate();
