"use client";

import * as THREE from "three";
import {CSS3DRenderer, CSS3DObject} from "three/examples/jsm/renderers/CSS3DRenderer";
import {useEffect, useRef} from "react";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader";
import {DRACOLoader} from "three/examples/jsm/loaders/DRACOLoader";

type ThreeSceneProps = { url: string };

export default function ThreeScene({url}: ThreeSceneProps) {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;

        /*** 🔹 SCENE & CAMERA ***/
        const scene = new THREE.Scene();
        const sceneGroup = new THREE.Group();
        scene.add(sceneGroup);

        const camera = new THREE.PerspectiveCamera(
            45,
            mountRef.current.clientWidth / mountRef.current.clientHeight,
            0.1,
            100
        );
        camera.position.set(0, 2, 8);

        /*** 🔹 RENDERERS ***/
        const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        renderer.domElement.style.position = "absolute";
        renderer.domElement.style.top = "0";
        renderer.domElement.style.left = "0";
        renderer.domElement.style.zIndex = "0";

        const cssRenderer = new CSS3DRenderer();
        cssRenderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        cssRenderer.domElement.style.position = "absolute";
        cssRenderer.domElement.style.top = "0";
        cssRenderer.domElement.style.left = "0";
        cssRenderer.domElement.style.zIndex = "1";

        mountRef.current.appendChild(renderer.domElement);
        mountRef.current.appendChild(cssRenderer.domElement);

        /*** 🔹 CONTROLS ***/
        const controls = new OrbitControls(camera, cssRenderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minDistance = 3;
        controls.maxDistance = 10;
        controls.maxPolarAngle = Math.PI / 2.2;

        /*** 🔹 LIGHTS ***/
        const dirLight = new THREE.DirectionalLight(0xffffff, 2);
        dirLight.position.set(5, 10, 5);
        scene.add(dirLight);
        scene.add(new THREE.AmbientLight(0xffffff, 1.2));

        /*** 🔹 PLATFORM ***/
        const platform = new THREE.Mesh(
            new THREE.CylinderGeometry(3.2, 3.3, 0.05, 64),
            new THREE.MeshStandardMaterial({
                color: 0x1d1d1d,
                metalness: 0.3,
                roughness: 0.7,
            })
        );
        platform.position.y = -1.5;
        sceneGroup.add(platform);

        /*** 🔹 MODEL LOADER ***/
        const draco = new DRACOLoader();
        draco.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
        const loader = new GLTFLoader();
        loader.setDRACOLoader(draco);

        const modelPaths = ["/phone-draco.glb", "/tablet-draco.glb", "/desktop-draco.glb"];
        const positions = [
            new THREE.Vector3(-2, -1.5, 0),
            new THREE.Vector3(0, -1.5, -2),
            new THREE.Vector3(2, -1.5, 0),
        ];
        const scales = [1.4, 0.8, 1];
        const devices: THREE.Group[] = [];

        /*** 🔹 LOAD EACH MODEL + ADD IFRAME SCREEN ***/
        modelPaths.forEach((path, i) => {
            loader.load(path, (gltf) => {
                const device = gltf.scene;
                device.position.copy(positions[i]);
                device.scale.set(scales[i], scales[i], scales[i]);
                sceneGroup.add(device);
                devices.push(device);

                // 🔸 PRAVI “SCREEN PLANE” (npr. za pozicioniranje iframe-a)
                const screen = new THREE.Object3D();
                screen.position.set(0, 1.1, 0.12); // prilagodi po uređaju
                device.add(screen);

                // 🔸 HTML iframe koji ide TAČNO na ekran
                const iframeEl = document.createElement("iframe");
                iframeEl.src = url;
                iframeEl.width = "400";
                iframeEl.height = "250";
                iframeEl.style.border = "none";
                iframeEl.style.borderRadius = "12px";
                iframeEl.style.pointerEvents = "auto";
                iframeEl.style.transformOrigin = "center center";

                const cssObj = new CSS3DObject(iframeEl);
                cssObj.scale.set(0.0025, 0.0025, 0.0025);
                screen.add(cssObj);

                // 🔸 Hover pauza
                iframeEl.addEventListener("mouseenter", () => (isPaused = true));
                iframeEl.addEventListener("mouseleave", () => (isPaused = false));

                console.log(`📱 Added iframe to ${path}`, screen.position);
            });
        });

        /*** 🔹 ANIMATION LOOP ***/
        let isPaused = false;
        const clock = new THREE.Clock();

        const animate = () => {
            requestAnimationFrame(animate);

            if (!isPaused) {
                const elapsed = clock.getElapsedTime() * 0.2;
                const radius = 8;
                camera.position.x = Math.sin(elapsed) * radius;
                camera.position.z = Math.cos(elapsed) * radius;
                camera.lookAt(0, 0.5, 0);
            }

            controls.update();
            renderer.render(scene, camera);
            cssRenderer.render(scene, camera);
        };
        animate();

        /*** 🔹 RESIZE ***/
        const handleResize = () => {
            camera.aspect = mountRef.current!.clientWidth / mountRef.current!.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(mountRef.current!.clientWidth, mountRef.current!.clientHeight);
            cssRenderer.setSize(mountRef.current!.clientWidth, mountRef.current!.clientHeight);
        };
        window.addEventListener("resize", handleResize);

        /*** 🔹 CLEANUP ***/
        return () => {
            renderer.dispose();
            window.removeEventListener("resize", handleResize);
            mountRef.current?.removeChild(renderer.domElement);
            mountRef.current?.removeChild(cssRenderer.domElement);
        };
    }, [url]);

    return (
        <div
            ref={mountRef}
            style={{
                width: "100%",
                height: "600px",
                position: "relative",
                overflow: "hidden",
            }}
        />
    );
}
