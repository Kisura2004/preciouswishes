import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface StarryBackground3DProps {
  className?: string;
  intensity?: 'full' | 'subtle';
}

// Generate a soft radial glow star texture dynamically on an offscreen canvas
function createStarGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = 64;
    
    // Radial gradient with intense warm white core and soft feathered golden halo
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    gradient.addColorStop(0.18, 'rgba(255, 253, 245, 0.95)');
    gradient.addColorStop(0.40, 'rgba(254, 240, 138, 0.35)');
    gradient.addColorStop(0.70, 'rgba(253, 230, 138, 0.10)');
    gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    // Subtle cross flare lines for major stars
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(64, 104);
    ctx.moveTo(24, 64);
    ctx.lineTo(104, 64);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function StarryBackground3D({
  className = '',
  intensity = 'full'
}: StarryBackground3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    // 1. Dark Space Scene & Perspective Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x010206, 0.012);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 0, 30);

    // 2. High-performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 3. Ambient & Point Lighting
    const ambientLight = new THREE.AmbientLight(0xfef08a, 0.3);
    scene.add(ambientLight);

    const starlight = new THREE.DirectionalLight(0xfffbeb, 1.2);
    starlight.position.set(25, 25, 15);
    scene.add(starlight);

    const warmGlow = new THREE.PointLight(0xfde047, 0.8, 60);
    warmGlow.position.set(-10, -12, 10);
    scene.add(warmGlow);

    // 4. Create Round Glowing Star Texture
    const starTexture = createStarGlowTexture();

    // 5. Multi-Layer Realistic Starfield (Warm, Bright, White-Only Stars)
    const starCount = intensity === 'full' ? 3200 : 1600;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);

    // Pure warm white & bright white star palette only
    const spectralColors = [
      new THREE.Color('#ffffff'), // Pure Crisp White
      new THREE.Color('#fffdf5'), // Warm Ivory White
      new THREE.Color('#fef9c3'), // Soft Sun Gold White
      new THREE.Color('#fde047')  // Bright Warm Yellow Gold
    ];

    for (let i = 0; i < starCount; i++) {
      const radius = 25 + Math.random() * 110;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = radius * Math.cos(phi);

      const colorIndex = Math.floor(Math.random() * spectralColors.length);
      const col = spectralColors[colorIndex];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;

      const isGiant = Math.random() > 0.95;
      starSizes[i] = isGiant ? (1.1 + Math.random() * 1.4) : (0.35 + Math.random() * 0.60);
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.8,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // 6. Milky Way Cosmic Band (Warm Champagne & Gold Dust)
    const mwCount = intensity === 'full' ? 2000 : 1000;
    const mwGeo = new THREE.BufferGeometry();
    const mwPositions = new Float32Array(mwCount * 3);
    const mwColors = new Float32Array(mwCount * 3);

    const cosmicPalette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#fef08a'),
      new THREE.Color('#fde047'),
      new THREE.Color('#f59e0b')
    ];

    for (let i = 0; i < mwCount; i++) {
      const t = (Math.random() - 0.5) * 110;
      const spread = (Math.random() - 0.5) * 14;

      const x = t * Math.cos(0.35) - spread * Math.sin(0.35);
      const y = t * Math.sin(0.35) + spread * Math.cos(0.35);
      const z = (Math.random() - 0.5) * 22 - 18;

      mwPositions[i * 3] = x;
      mwPositions[i * 3 + 1] = y;
      mwPositions[i * 3 + 2] = z;

      const col = cosmicPalette[Math.floor(Math.random() * cosmicPalette.length)];
      mwColors[i * 3] = col.r;
      mwColors[i * 3 + 1] = col.g;
      mwColors[i * 3 + 2] = col.b;
    }

    mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPositions, 3));
    mwGeo.setAttribute('color', new THREE.BufferAttribute(mwColors, 3));

    const mwMat = new THREE.PointsMaterial({
      size: 0.55,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const mwPoints = new THREE.Points(mwGeo, mwMat);
    scene.add(mwPoints);

    // 7. Orbiting 3D Space Satellite Mesh (Sleek & Subtle)
    const satelliteGroup = new THREE.Group();

    const hullGeo = new THREE.BoxGeometry(0.4, 0.4, 0.7);
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.8 });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    satelliteGroup.add(hullMesh);

    const solarGeo = new THREE.BoxGeometry(2.2, 0.02, 0.4);
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.15, metalness: 0.9 });
    const solarMesh = new THREE.Mesh(solarGeo, solarMat);
    satelliteGroup.add(solarMesh);

    const dishGeo = new THREE.SphereGeometry(0.22, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.4);
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.7, side: THREE.DoubleSide });
    const dishMesh = new THREE.Mesh(dishGeo, dishMat);
    dishMesh.position.set(0, 0.4, 0);
    dishMesh.rotation.x = -Math.PI / 2;
    satelliteGroup.add(dishMesh);

    const ledGeo = new THREE.SphereGeometry(0.035, 8, 8);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(0, -0.25, 0.3);
    satelliteGroup.add(ledMesh);

    satelliteGroup.position.set(-20, 12, -8);
    scene.add(satelliteGroup);

    // 8. Subtle, Delicate Shooting Star / Comet Generator
    interface Comet {
      head: THREE.Mesh;
      trail: THREE.Line;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
    }

    const activeComets: Comet[] = [];

    const spawnComet = () => {
      // Smaller, subtle comet head
      const headGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
      const head = new THREE.Mesh(headGeo, headMat);

      const startX = 22 + (Math.random() - 0.5) * 20;
      const startY = 16 + Math.random() * 8;
      const startZ = (Math.random() - 0.5) * 15;

      head.position.set(startX, startY, startZ);

      // Fine, delicate trail
      const trailPoints = [new THREE.Vector3(startX, startY, startZ), new THREE.Vector3(startX + 2.5, startY + 1.5, startZ)];
      const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPoints);
      const trailMat = new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.45 });
      const trail = new THREE.Line(trailGeo, trailMat);

      scene.add(head);
      scene.add(trail);

      activeComets.push({
        head,
        trail,
        vx: -0.45 - Math.random() * 0.3,
        vy: -0.28 - Math.random() * 0.15,
        vz: (Math.random() - 0.5) * 0.05,
        life: 0,
        maxLife: 60 + Math.random() * 40
      });
    };

    // 9. Smooth Pointer Parallax Interaction
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 3;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('mousemove', handlePointerMove);

    // 10. Main Render Loop with Dynamic Star Twinkling Shimmer
    let animId: number;
    let clock = new THREE.Clock();
    let cometTimer = 0;

    const animate = () => {
      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Damped smooth camera parallax
      currentMouseX += (targetMouseX - currentMouseX) * 0.035;
      currentMouseY += (targetMouseY - currentMouseY) * 0.035;

      camera.position.x = currentMouseX;
      camera.position.y = -currentMouseY;
      camera.lookAt(0, 0, 0);

      // Realistic twinkle pulsation for stars
      starMat.opacity = 0.85 + Math.sin(elapsedTime * 2.2) * 0.12;

      // Celestial rotation
      starPoints.rotation.y = elapsedTime * 0.008;
      mwPoints.rotation.y = elapsedTime * 0.012;

      // Satellite orbital flight trajectory
      const satAngle = elapsedTime * 0.2;
      satelliteGroup.position.x = Math.cos(satAngle) * 24;
      satelliteGroup.position.y = Math.sin(satAngle * 0.6) * 10 + 3;
      satelliteGroup.position.z = Math.sin(satAngle) * 14 - 8;

      satelliteGroup.rotation.x = elapsedTime * 0.25;
      satelliteGroup.rotation.y = elapsedTime * 0.35;

      // Blinking green LED indicator
      ledMat.opacity = Math.sin(elapsedTime * 6) > 0 ? 1 : 0.1;

      // Spawn comets every 3 seconds
      cometTimer += delta;
      if (cometTimer > 3.0) {
        spawnComet();
        cometTimer = 0;
      }

      // Update active shooting star comets
      for (let i = activeComets.length - 1; i >= 0; i--) {
        const c = activeComets[i];
        c.life++;

        c.head.position.x += c.vx;
        c.head.position.y += c.vy;
        c.head.position.z += c.vz;

        const headPos = c.head.position;
        const tailPos = new THREE.Vector3(
          headPos.x - c.vx * 14,
          headPos.y - c.vy * 14,
          headPos.z - c.vz * 14
        );

        c.trail.geometry.setFromPoints([headPos, tailPos]);
        (c.trail.material as THREE.LineBasicMaterial).opacity = 1 - c.life / c.maxLife;

        if (c.life >= c.maxLife) {
          scene.remove(c.head);
          scene.remove(c.trail);
          c.head.geometry.dispose();
          c.trail.geometry.dispose();
          activeComets.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    // Resize Observer
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth || window.innerWidth;
      const h = containerRef.current.clientHeight || window.innerHeight;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handlePointerMove);
      resizeObserver.disconnect();
      renderer.dispose();
      starGeo.dispose();
      starMat.dispose();
      mwGeo.dispose();
      mwMat.dispose();
      hullGeo.dispose();
      solarGeo.dispose();
      dishGeo.dispose();
      starTexture.dispose();
    };
  }, [intensity]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none z-0 ${className}`}
      style={{
        background: 'radial-gradient(ellipse at 50% 100%, #050814 0%, #020308 60%, #010204 100%)'
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block opacity-95" />
    </div>
  );
}
