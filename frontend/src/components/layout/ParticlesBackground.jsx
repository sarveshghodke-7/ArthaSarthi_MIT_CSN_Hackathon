"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

// Module-level singleton — engine is only ever initialized once per browser session
let _engineReady = false;
let _enginePromise = null;

export default function ParticlesBackground() {
  const [init, setInit] = useState(_engineReady);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    if (_engineReady) { setInit(true); return; }
    if (!_enginePromise) {
      _enginePromise = initParticlesEngine(async (engine) => {
        await loadSlim(engine);
      });
    }
    _enginePromise.then(() => {
      _engineReady = true;
      setInit(true);
    });
  }, []);

  if (!init) return null;

  return (
    <Particles
      id="tsparticles"
      className="fixed inset-0 z-0 pointer-events-none"
      options={{
        background: { color: { value: "transparent" } },
        fpsLimit: 60,
        interactivity: {
          detectsOn: "window",
          events: {
            onHover: { enable: true, mode: ["grab", "attract"] },
            onClick: { enable: true, mode: "push" },
            resize: true,
          },
          modes: {
            grab: { distance: 150, links: { opacity: 0.8 } },
            attract: { distance: 200, duration: 0.4, factor: 3 },
            push: { quantity: 4 },
          },
        },
        particles: {
          color: { value: isDark ? ["#818cf8", "#c084fc", "#22d3ee"] : ["#4f46e5", "#7c3aed", "#0284c7"] },
          links: {
            color: isDark ? "#a5b4fc" : "#6366f1",
            distance: 150,
            enable: true,
            opacity: isDark ? 0.5 : 0.4,
            width: 1.5,
          },
          move: {
            enable: true,
            speed: 1,
            direction: "none",
            random: true,
            straight: false,
            outModes: { default: "bounce" },
          },
          number: {
            value: 80,
            density: { enable: true, area: 800 },
          },
          opacity: {
            value: isDark ? 0.7 : 0.8,
            animation: { enable: true, speed: 1, minimumValue: 0.3 },
          },
          size: {
            value: { min: 1.5, max: 3.5 },
            animation: { enable: true, speed: 2, minimumValue: 0.8 },
          },
        },
        detectRetina: true,
      }}
    />
  );
}
