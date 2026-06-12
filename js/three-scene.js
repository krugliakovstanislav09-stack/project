import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/controls/OrbitControls.js";

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("canvas-container");
    if (!container) {
        console.error("canvas-container не найден!");
        return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
    camera.position.set(0, 1.2, 5);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
    });
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.HemisphereLight(0xffffff, 0x222222, 1.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const grid = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
    grid.position.y = -1;
    scene.add(grid);

    const axes = new THREE.AxesHelper(2.5);
    scene.add(axes);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.4, 0);
    controls.update();

    let model = null;
    const loader = new GLTFLoader();
    const modelUrl = "./models/model.glb";

    loader.load(
        modelUrl,
        (gltf) => {
            model = gltf.scene;
            model.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    if (child.material) {
                        child.material.side = THREE.DoubleSide;
                        child.material.needsUpdate = true;
                    }
                }
            });

            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            model.position.sub(center);
            scene.add(model);

            const maxDim = Math.max(size.x, size.y, size.z);
            const fov = camera.fov * (Math.PI / 180);
            const cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 2.2;
            camera.position.set(0, size.y * 0.2, cameraZ);
            camera.lookAt(0, 0, 0);
            camera.far = cameraZ * 10;
            camera.updateProjectionMatrix();
            controls.target.set(0, 0, 0);
            controls.update();

            console.log("✓ Модель успешно загружена:", modelUrl);
        },
        (progress) => {
            if (progress.total) {
                const percent = ((progress.loaded / progress.total) * 100).toFixed(1);
                console.log(`Загрузка модели: ${percent}%`);
            }
        },
        (error) => {
            console.error("✗ Ошибка загрузки модели:", error);
        }
    );

    const testCube = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.6, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x00bfff })
    );
    testCube.position.set(0, 0.3, 0);
    scene.add(testCube);

    function resize() {
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || 600;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    window.addEventListener("resize", resize);
    resize();

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        if (model) {
            model.rotation.y += 0.0025;
        }
        testCube.rotation.y += 0.01;
        renderer.render(scene, camera);
    }

    animate();
    console.log("Three.js сцена инициализирована!");
});
