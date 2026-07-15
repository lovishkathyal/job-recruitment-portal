import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function TechMeshCanvas({ isDark = false }: { isDark?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create Scene, Camera and WebGLRenderer
    const scene = new THREE.Scene();
    const fogColor = isDark ? 0x090d16 : 0xf8fafc;
    scene.fog = new THREE.FogExp2(fogColor, 0.0055); // blend with active background

    const initialWidth = container.clientWidth || window.innerWidth || 800;
    const initialHeight = container.clientHeight || window.innerHeight || 600;

    const camera = new THREE.PerspectiveCamera(
      60,
      initialWidth / initialHeight,
      1,
      1000
    );
    camera.position.z = 160;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialWidth, initialHeight);
    container.appendChild(renderer.domElement);

    // Create 3D particles geometry
    const particleCount = 110;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];

    for (let i = 0; i < particleCount; i++) {
      // Spread particles across a nice 3D box
      positions[i * 3] = (Math.random() - 0.5) * 320;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 320;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 320;

      // Smooth float speeds
      velocities.push({
        x: (Math.random() - 0.5) * 0.15,
        y: (Math.random() - 0.5) * 0.15,
        z: (Math.random() - 0.5) * 0.15,
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Create beautiful glowing circular particle texture
    const createCircleTexture = () => {
      const matCanvas = document.createElement('canvas');
      matCanvas.width = 16;
      matCanvas.height = 16;
      const matContext = matCanvas.getContext('2d');
      if (matContext) {
        const gradient = matContext.createRadialGradient(8, 8, 0, 8, 8, 8);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        if (isDark) {
          gradient.addColorStop(0.3, 'rgba(6, 182, 212, 0.95)'); // Cyan accent for dark mode
          gradient.addColorStop(0.7, 'rgba(124, 58, 237, 0.4)'); // Purple for dark mode
        } else {
          gradient.addColorStop(0.3, 'rgba(99, 102, 241, 0.85)'); // Indigo
          gradient.addColorStop(0.7, 'rgba(139, 92, 246, 0.3)');  // Purple
        }
        gradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
        matContext.fillStyle = gradient;
        matContext.fillRect(0, 0, 16, 16);
      }
      return new THREE.CanvasTexture(matCanvas);
    };

    const material = new THREE.PointsMaterial({
      size: isDark ? 5.0 : 5.5,
      map: createCircleTexture(),
      transparent: true,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Create connecting line system
    const lineColor = isDark ? 0x6366f1 : 0x4f46e5; // electric indigo vs deep indigo
    const lineMaterial = new THREE.LineBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: isDark ? 0.25 : 0.45,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    const lineGeometry = new THREE.BufferGeometry();
    const maxConnections = 240;
    const linePositions = new Float32Array(maxConnections * 2 * 3);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // Mouse coordinates tracking for subtle parallax tilt
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      // Map mouse coordinate relative to screen center
      mouseX = (event.clientX - window.innerWidth / 2) * 0.12;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.12;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth || 800;
      const h = container.clientHeight || window.innerHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Dampened target transition for camera tracking
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;
      camera.position.x = targetX;
      camera.position.y = -targetY;
      camera.lookAt(scene.position);

      // Continuous cosmic rotational drift
      particles.rotation.y += 0.0008;
      particles.rotation.x += 0.0004;
      lines.rotation.y += 0.0008;
      lines.rotation.x += 0.0004;

      // Update particle positions in float space
      const positionsArr = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const xIdx = i * 3;
        const yIdx = i * 3 + 1;
        const zIdx = i * 3 + 2;

        positionsArr[xIdx] += velocities[i].x;
        positionsArr[yIdx] += velocities[i].y;
        positionsArr[zIdx] += velocities[i].z;

        // Boundary wrapping
        if (Math.abs(positionsArr[xIdx]) > 160) velocities[i].x *= -1;
        if (Math.abs(positionsArr[yIdx]) > 160) velocities[i].y *= -1;
        if (Math.abs(positionsArr[zIdx]) > 160) velocities[i].z *= -1;
      }
      geometry.attributes.position.needsUpdate = true;

      // Dynamically connect adjacent 3D points
      let lineIdx = 0;
      const linePositionsArr = lineGeometry.attributes.position.array as Float32Array;
      linePositionsArr.fill(0); // clear previous states

      for (let i = 0; i < particleCount && lineIdx < maxConnections; i++) {
        const x1 = positionsArr[i * 3];
        const y1 = positionsArr[i * 3 + 1];
        const z1 = positionsArr[i * 3 + 2];

        for (let j = i + 1; j < particleCount && lineIdx < maxConnections; j++) {
          const x2 = positionsArr[j * 3];
          const y2 = positionsArr[j * 3 + 1];
          const z2 = positionsArr[j * 3 + 2];

          const dx = x1 - x2;
          const dy = y1 - y2;
          const dz = z1 - z2;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          // Connection threshold
          if (dist < 50) {
            const posIdx = lineIdx * 6;
            // Node A
            linePositionsArr[posIdx] = x1;
            linePositionsArr[posIdx + 1] = y1;
            linePositionsArr[posIdx + 2] = z1;
            // Node B
            linePositionsArr[posIdx + 3] = x2;
            linePositionsArr[posIdx + 4] = y2;
            linePositionsArr[posIdx + 5] = z2;

            lineIdx++;
          }
        }
      }
      lineGeometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Clean up all resources properly
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      renderer.dispose();
    };
  }, [isDark]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full overflow-hidden"
      style={{ opacity: 0.95 }}
    />
  );
}
