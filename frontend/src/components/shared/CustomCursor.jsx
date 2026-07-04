import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const trailRefs = useRef([]);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;
    if (!cursor || !dot) return;

    const mousePos = { x: 0, y: 0 };

    const onMouseMove = (e) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;

      // Dot follows instantly
      gsap.to(dot, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.08,
        ease: "power2.out",
      });

      // Outer ring follows with trail
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.45,
        ease: "power3.out",
      });

      // Animate trail particles
      trailRefs.current.forEach((trail, i) => {
        if (trail) {
          gsap.to(trail, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.3 + i * 0.12,
            ease: "power2.out",
            opacity: 0.6 - i * 0.15,
          });
        }
      });
    };

    const onMouseEnterInteractive = () => {
      setIsHovering(true);
      gsap.to(cursor, {
        scale: 2.2,
        duration: 0.35,
        ease: "elastic.out(1, 0.4)",
      });
    };

    const onMouseLeaveInteractive = () => {
      setIsHovering(false);
      gsap.to(cursor, {
        scale: 1,
        duration: 0.35,
        ease: "elastic.out(1, 0.4)",
      });
    };

    const onMouseDown = () => {
      setIsClicking(true);
      gsap.to(cursor, {
        scale: 0.7,
        duration: 0.15,
        ease: "power3.out",
      });
      gsap.to(dot, {
        scale: 2.5,
        duration: 0.15,
        ease: "power3.out",
      });
    };

    const onMouseUp = () => {
      setIsClicking(false);
      gsap.to(cursor, {
        scale: isHovering ? 2.2 : 1,
        duration: 0.4,
        ease: "elastic.out(1, 0.3)",
      });
      gsap.to(dot, {
        scale: 1,
        duration: 0.4,
        ease: "elastic.out(1, 0.3)",
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    // Use a MutationObserver to continuously bind interactive elements
    const bindInteractive = () => {
      const elements = document.querySelectorAll(
        "a, button, input, select, textarea, [data-cursor-hover], [role='button']"
      );
      elements.forEach((el) => {
        el.removeEventListener("mouseenter", onMouseEnterInteractive);
        el.removeEventListener("mouseleave", onMouseLeaveInteractive);
        el.addEventListener("mouseenter", onMouseEnterInteractive);
        el.addEventListener("mouseleave", onMouseLeaveInteractive);
      });
    };

    bindInteractive();
    const observer = new MutationObserver(bindInteractive);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      observer.disconnect();
    };
  }, [isHovering]);

  return (
    <>
      {/* Trail particles */}
      {[0, 1, 2].map((i) => (
        <div
          key={`trail-${i}`}
          ref={(el) => (trailRefs.current[i] = el)}
          className="fixed top-0 left-0 pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 hidden lg:block"
          style={{ willChange: "transform" }}
        >
          <div
            className="rounded-full"
            style={{
              width: `${6 - i * 1.5}px`,
              height: `${6 - i * 1.5}px`,
              background: `radial-gradient(circle, ${
                i === 0
                  ? "rgba(139,92,246,0.6)"
                  : i === 1
                  ? "rgba(59,130,246,0.4)"
                  : "rgba(6,182,212,0.3)"
              }, transparent)`,
              filter: "blur(0.5px)",
            }}
          />
        </div>
      ))}

      {/* Main crosshair ring */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden lg:block"
        style={{ willChange: "transform" }}
      >
        <div className="relative w-10 h-10">
          {/* Outer rotating ring */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 40 40"
            style={{
              animation: "cursor-spin 3s linear infinite",
            }}
          >
            {/* Dashed ring */}
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke={isClicking ? "#8b5cf6" : isHovering ? "#60a5fa" : "rgba(255,255,255,0.5)"}
              strokeWidth="1.5"
              strokeDasharray="6 4"
              style={{ transition: "stroke 0.3s ease" }}
            />
          </svg>

          {/* Crosshair lines */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 40 40"
          >
            {/* Top */}
            <line x1="20" y1="2" x2="20" y2="10" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            {/* Bottom */}
            <line x1="20" y1="30" x2="20" y2="38" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            {/* Left */}
            <line x1="2" y1="20" x2="10" y2="20" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            {/* Right */}
            <line x1="30" y1="20" x2="38" y2="20" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />

            {/* Corner brackets */}
            {/* Top-left */}
            <polyline points="8,13 8,8 13,8" fill="none" stroke={isHovering ? "#60a5fa" : "rgba(255,255,255,0.4)"} strokeWidth="1.5" style={{ transition: "stroke 0.3s ease" }} />
            {/* Top-right */}
            <polyline points="27,8 32,8 32,13" fill="none" stroke={isHovering ? "#60a5fa" : "rgba(255,255,255,0.4)"} strokeWidth="1.5" style={{ transition: "stroke 0.3s ease" }} />
            {/* Bottom-left */}
            <polyline points="8,27 8,32 13,32" fill="none" stroke={isHovering ? "#60a5fa" : "rgba(255,255,255,0.4)"} strokeWidth="1.5" style={{ transition: "stroke 0.3s ease" }} />
            {/* Bottom-right */}
            <polyline points="27,32 32,32 32,27" fill="none" stroke={isHovering ? "#60a5fa" : "rgba(255,255,255,0.4)"} strokeWidth="1.5" style={{ transition: "stroke 0.3s ease" }} />
          </svg>

          {/* Glow effect on hover */}
          {isHovering && (
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(96,165,250,0.15) 0%, transparent 70%)",
                animation: "cursor-pulse 1.5s ease-in-out infinite",
              }}
            />
          )}
        </div>
      </div>

      {/* Center dot / crosshair center */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden lg:block"
        style={{ willChange: "transform" }}
      >
        <div className="relative">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: isClicking
                ? "#a78bfa"
                : isHovering
                ? "#60a5fa"
                : "#3b82f6",
              boxShadow: isHovering
                ? "0 0 8px rgba(96,165,250,0.8), 0 0 16px rgba(96,165,250,0.4)"
                : "0 0 6px rgba(59,130,246,0.6)",
              transition: "background 0.3s ease, box-shadow 0.3s ease",
            }}
          />
        </div>
      </div>
    </>
  );
}
