import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
const vertexShader = `
  uniform float uTime;
  uniform float uSize;
  uniform vec3 uMouse;
  uniform float uMouseForce;
  attribute vec4 aRandom;

  void main() {
    vec3 pos = position;
    float time = uTime * (0.2 + aRandom.y * 0.3);
    float breathe = sin(time + aRandom.x * 6.28) * 0.08;
    vec3 toMouse = pos - uMouse;
    float dist = length(toMouse);
    float influence = smoothstep(uMouseForce * 20.0, 0.0, dist);
    float pushFactor = influence * 1.5;
    pos += normalize(toMouse + vec3(0.001)) * pushFactor;
    pos.y += breathe;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (180.0 / -mv.z) * (1.0 + breathe);
  }
`;
const fragmentShader = `
  uniform vec3 uColor;
  varying float vDepth;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.1, d);
    alpha *= alpha;
    vec3 finalColor = mix(uColor, vec3(1.0), smoothstep(0.1, 0.5, d) * 0.3);
    gl_FragColor = vec4(finalColor, alpha * 0.9);
  }
`;
export default function CitySync() {
  const containerRef = useRef(null);
  const frameRef = useRef(0);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const config = {
      particleCount: 12e3,
      particleSize: 1.8,
      buildingCount: 6,
      connectionDistance: 12,
      buildingSpread: 180,
      mouseForce: 2.5,
      colors: { background: 132631, particle: 3900150, connection: 6333946 }
    };
    const mouse = new THREE.Vector2(9999, 9999);
    const raycaster = new THREE.Raycaster();
    const intersectionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let time = 0;
    const clock = new THREE.Clock();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(config.colors.background);
    scene.fog = new THREE.FogExp2(config.colors.background, 15e-4);
    const camera = new THREE.PerspectiveCamera(60, container.offsetWidth / container.offsetHeight, 0.1, 1e3);
    camera.position.set(0, 0, 120);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    const positions = new Float32Array(config.particleCount * 3);
    const randoms = new Float32Array(config.particleCount * 4);
    const particlesPerBuilding = Math.floor(config.particleCount / config.buildingCount);
    for (let b = 0; b < config.buildingCount; b++) {
      const buildingCenterX = (Math.random() - 0.5) * config.buildingSpread;
      const buildingCenterZ = (Math.random() - 0.5) * config.buildingSpread;
      for (let i = 0; i < particlesPerBuilding; i++) {
        const idx = (b * particlesPerBuilding + i) * 3;
        const rIdx = b * particlesPerBuilding + i;
        const heightFactor = Math.pow(Math.random(), 0.6);
        const shapeType = Math.random();
        randoms[rIdx * 4 + 2] = shapeType;
        const baseWidth = 25 + Math.random() * 20;
        const y = heightFactor * 100 - 50;
        let x, z;
        if (shapeType < 0.4) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.pow(Math.random(), 0.5) * baseWidth;
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist * 0.7;
        } else if (shapeType < 0.7) {
          const side = Math.floor(Math.random() * 3);
          const t = Math.random();
          const halfW = baseWidth;
          if (side === 0) {
            x = -halfW + t * halfW * 2;
            z = -halfW * 0.6;
          } else if (side === 1) {
            x = halfW + t * halfW;
            z = -halfW * 0.6 + t * halfW * 1.2;
          } else {
            x = -halfW - t * halfW;
            z = -halfW * 0.6 + t * halfW * 1.2;
          }
          const jitterX = (Math.random() - 0.5) * 6;
          const jitterZ = (Math.random() - 0.5) * 6;
          x += jitterX;
          z += jitterZ;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.pow(Math.random(), 0.6) * baseWidth;
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
        }
        x += buildingCenterX;
        z += buildingCenterZ;
        positions[idx] = x;
        positions[idx + 1] = y;
        positions[idx + 2] = z;
        randoms[rIdx * 4] = Math.random();
        randoms[rIdx * 4 + 1] = Math.random();
        randoms[rIdx * 4 + 3] = Math.random();
      }
    }
    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 4));
    const particlesMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: config.particleSize },
        uColor: { value: new THREE.Color(config.colors.particle) },
        uMouse: { value: new THREE.Vector3(9999, 9999, 0) },
        uMouseForce: { value: config.mouseForce }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    particles.frustumCulled = false;
    scene.add(particles);
    const indices = [];
    const particlePositions = [];
    for (let i = 0; i < config.particleCount; i++) {
      particlePositions.push({
        x: positions[i * 3],
        y: positions[i * 3 + 1],
        z: positions[i * 3 + 2]
      });
    }
    for (let i = 0; i < config.particleCount; i++) {
      for (let j = i + 1; j < config.particleCount; j++) {
        if (indices.length / 2 >= 35e3) break;
        const p1 = particlePositions[i];
        const p2 = particlePositions[j];
        if (Math.abs(p1.y - p2.y) < config.connectionDistance && Math.abs(p1.x - p2.x) < config.connectionDistance && Math.abs(p1.z - p2.z) < config.connectionDistance) {
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dz = p1.z - p2.z;
          if (dx * dx + dy * dy + dz * dz < config.connectionDistance * config.connectionDistance) {
            indices.push(i, j);
          }
        }
      }
      if (indices.length / 2 >= 35e3) break;
    }
    const connectionsGeometry = new THREE.BufferGeometry();
    connectionsGeometry.setIndex(indices);
    connectionsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const connectionsMaterial = new THREE.LineBasicMaterial({
      color: config.colors.connection,
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const connections = new THREE.LineSegments(connectionsGeometry, connectionsMaterial);
    scene.add(connections);
    const onMouseMove = (event) => {
      const rect = container.getBoundingClientRect();
      mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      intersectionPlane.normal.copy(camera.position).normalize();
      const intersection = new THREE.Vector3();
      raycaster.ray.intersectPlane(intersectionPlane, intersection);
      if (intersection) {
        particlesMaterial.uniforms.uMouse.value.copy(intersection);
      }
    };
    const onClick = () => {
      const tl = gsap.timeline();
      tl.to(particlesMaterial.uniforms.uMouseForce, {
        value: 15,
        duration: 0.5,
        ease: "power3.out"
      }, 0);
      tl.to(particlesMaterial.uniforms.uMouseForce, {
        value: config.mouseForce,
        duration: 2,
        ease: "power2.inOut"
      }, 0);
    };
    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("click", onClick);
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.offsetWidth / container.offsetHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.offsetWidth, container.offsetHeight);
    };
    window.addEventListener("resize", onResize);
    const animate = () => {
      time += clock.getDelta();
      particlesMaterial.uniforms.uTime.value = time;
      particles.rotation.y = time * 0.02;
      connections.rotation.y = time * 0.02;
      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      cancelAnimationFrame(frameRef.current);
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      connectionsGeometry.dispose();
      connectionsMaterial.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);
  return <div
    ref={containerRef}
    className="absolute inset-0"
    style={{ cursor: "none" }}
  />;
}
