import { useState, useEffect, useRef } from "react";
import { earrings, shoes, rings, dress, bag } from "./assets";
import "./tokens.css";

const G = {
  gold: "var(--color-accent-gold)",               // #e6cdb5
  goldBright: "var(--color-accent-gold-lighter)",  // #f6e6d9
  goldDim: "var(--color-accent-gold-bright)",      // #d8b88a
  sparkle: "var(--color-bg-sparkle)",              // #f0eee9
  dark: "var(--color-accent-teal-very-dark)",      // #0a1f20
  deepGreen: "var(--color-accent-teal-dark)",      // #163F43
  midGreen: "var(--color-accent-teal)",            // #1E5A5E
  boxFront: "var(--color-primary)",                // #50816b
  boxSide: "var(--color-accent-teal-dark)",        // #163F43
  boxTop: "var(--color-primary)",                  // #50816b
  boxBottom: "var(--color-accent-teal-very-dark)", // #0a1f20
};

function useResponsiveBox() {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window === "undefined" ? 1280 : window.innerWidth,
  }));

  useEffect(() => {
    const updateViewport = () => setViewport({ width: window.innerWidth });
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const isMobile = viewport.width < 600;
  const isWide = viewport.width >= 1600;

  return { isMobile, isWide };
}

function Box3D({ isOpen, W, H, D }) {
  const faceBase = {
    position: "absolute",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    boxSizing: "border-box",
  };

  return (
    <div style={{ position: "relative", width: W, height: H + D, transformStyle: "preserve-3d" }}>
      {/* BODY */}
      <div style={{ position: "absolute", top: D, width: W, height: H, transformStyle: "preserve-3d" }}>
        {/* Front */}
        <div style={{
          ...faceBase, width: W, height: H,
          background: `linear-gradient(160deg, ${G.boxFront}, var(--color-primary-darker))`,
          border: `1px solid var(--color-border-accent-gold)`,
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
          transform: `translateZ(${D / 2}px)`,
          display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column"
        }}>
          <span style={{ fontFamily: 'Holimount, Georgia, serif', color: G.gold, fontSize: W * 0.082 }}>Svara</span>
          <span style={{ fontFamily: "var(--font-family-primary)", fontStyle: "italic", color: G.goldDim, fontSize: W * 0.036, letterSpacing: 5, marginTop: 4 }}>wear your voice</span>
          <div style={{ position: "absolute", bottom: 14, width: 34, height: 9, background: `linear-gradient(135deg, var(--color-accent-gold), ${G.gold}, var(--color-accent-gold-bright))`, borderRadius: 3, boxShadow: "0 2px 6px var(--color-overlay-dark-medium)" }} />
        </div>
        {/* Back */}
        <div style={{ ...faceBase, width: W, height: H, background: `linear-gradient(160deg, ${G.boxSide}, var(--color-primary-darker))`, border: `1px solid var(--color-border-accent-light)`, transform: `rotateY(180deg) translateZ(${D / 2}px)` }} />
        {/* Left */}
        <div style={{ ...faceBase, width: D, height: H, background: `linear-gradient(160deg, ${G.boxSide}, var(--color-primary-darker))`, border: `1px solid var(--color-border-accent)`, transform: `rotateY(-90deg) translateZ(${W / 2}px)` }} />
        {/* Right */}
        <div style={{ ...faceBase, width: D, height: H, background: `linear-gradient(160deg, ${G.boxSide}, var(--color-primary-darker))`, border: `1px solid var(--color-border-accent)`, transform: `rotateY(90deg) translateZ(${W / 2}px)` }} />
        {/* Bottom */}
        <div style={{ ...faceBase, width: W, height: D, background: G.boxBottom, transform: `rotateX(-90deg) translateZ(${H}px)` }} />
        {/* Inner floor */}
        <div style={{ ...faceBase, width: W, height: D, background: `linear-gradient(180deg, var(--color-accent-teal-dark), var(--color-accent-teal-very-dark))`, transform: `rotateX(90deg) translateZ(0px)` }} />
      </div>

      {/* LID */}
      <div style={{
        position: "absolute", top: 0, width: W, height: D,
        transformStyle: "preserve-3d",
        transformOrigin: `center ${D}px`,
        transform: isOpen ? `rotateX(115deg)` : `rotateX(0deg)`,
        transition: "transform 1.6s cubic-bezier(0.4,0,0.15,1), opacity 0.3s ease 1.3s",
        opacity: isOpen ? 0 : 1,
      }}>
        <div style={{
          ...faceBase, width: W, height: D,
          background: `linear-gradient(160deg, ${G.boxTop}, var(--color-primary-darker))`,
          border: `1px solid var(--color-overlay-gold-light)`,
          transform: `rotateX(90deg) translateZ(${D / 2}px)`,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <div style={{ position: "absolute", width: "100%", height: 2, background: `linear-gradient(90deg, transparent, var(--color-overlay-gold-accent), transparent)`, top: "50%", transform: "translateY(-50%)" }} />
          <div style={{ position: "absolute", height: "100%", width: 2, background: `linear-gradient(180deg, transparent, var(--color-overlay-gold-accent), transparent)`, left: "50%", transform: "translateX(-50%)" }} />
          <svg width="56" height="30" viewBox="0 0 56 30" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
            <path d="M28 15 Q20 4 8 7 Q2 8 4 15 Q6 21 15 19 Q22 18 28 15 Z" fill="var(--color-overlay-gold-accent-very-dark)" stroke="var(--color-overlay-gold-accent-faint)" strokeWidth="0.8" />
            <path d="M28 15 Q36 4 48 7 Q54 8 52 15 Q50 21 41 19 Q34 18 28 15 Z" fill="var(--color-overlay-gold-accent-very-dark)" stroke="var(--color-overlay-gold-accent-faint)" strokeWidth="0.8" />
            <ellipse cx="28" cy="15" rx="4" ry="4" fill="var(--color-overlay-gold-accent-faint-alt)" />
          </svg>
        </div>
        <div style={{
          ...faceBase, width: W, height: D * 0.12,
          background: `linear-gradient(160deg, ${G.boxFront}, var(--color-primary-darker))`,
          border: `1px solid var(--color-overlay-selection)`, borderTop: "none",
          transform: `translateZ(${D / 2}px)`, bottom: 0, position: "absolute"
        }}>
          <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", fontFamily: "Holimount, Georgia, serif", fontStyle: "italic", color: "var(--color-overlay-gold-accent-very-dark)", fontSize: 9, letterSpacing: 4, whiteSpace: "nowrap" }}>✦ svara ✦</span>
        </div>
        <div style={{ ...faceBase, width: W, height: D * 0.12, background: G.boxSide, position: "absolute", bottom: 0, transform: `rotateY(180deg) translateZ(${D / 2}px)` }} />
        <div style={{ ...faceBase, width: D, height: D * 0.12, background: G.boxSide, position: "absolute", bottom: 0, transform: `rotateY(-90deg) translateZ(${W / 2}px)` }} />
        <div style={{ ...faceBase, width: D, height: D * 0.12, background: G.boxSide, position: "absolute", bottom: 0, transform: `rotateY(90deg) translateZ(${W / 2}px)` }} />
      </div>
    </div>
  );
}

function ProductImage({ src, alt, width, height, style = {} }) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      style={{
        width,
        height,
        objectFit: "contain",
        objectPosition: "center bottom",
        display: "block",
        userSelect: "none",
        WebkitUserSelect: "none",
        filter: "drop-shadow(0 12px 32px var(--color-overlay-dark-strong))",
        ...style,
      }}
    />
  );
}

function ItemCard({ isOpen, label, delay, targetX, targetY, children, onClick }) {
  return (
    <div style={{
      position: "absolute",
      left: "50%", top: "50%",
      transform: isOpen
        ? `translate(calc(-50% + ${targetX}px), calc(-50% + ${targetY}px)) scale(1)`
        : `translate(-50%, -50%) scale(0.05)`,
      opacity: isOpen ? 1 : 0,
      transition: `transform 1.1s cubic-bezier(0.15,0.9,0.3,1.05) ${delay}s, opacity 0.7s ease ${delay}s`,
      zIndex: 15,
      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
      pointerEvents: isOpen ? "auto" : "none",
      cursor: onClick ? "pointer" : "default",
    }}>
      <button
        type="button"
        onClick={onClick}
        aria-label={`Open ${label} section`}
        style={{ padding: 0, border: 0, background: "none", cursor: "inherit" }}
      >
        {children}
      </button>
      <span style={{
        fontFamily: "var(--font-family-primary)",
        fontStyle: "italic",
        color: "var(--color-overlay-teal-very-dark)",
        fontSize: 9,
        letterSpacing: 2,
        whiteSpace: "nowrap",
        opacity: isOpen ? 1 : 0,
        transition: `opacity 0.5s ease ${delay + 0.3}s`,
        textTransform: "uppercase",
        fontWeight: 500,
      }}>
        {label}
      </span>
      {isOpen && (
        <span style={{
          fontFamily: "var(--font-family-primary)",
          color: "var(--color-overlay-teal-medium)",
          fontSize: 8,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          opacity: 0.85,
          marginTop: 2,
          whiteSpace: "nowrap",
        }}>
          tap to open
        </span>
      )}
    </div>
  );
}

function Particle({ x, y, size, duration, delay, drift }) {
  return (
    <div style={{
      position: "absolute", left: x, top: y,
      width: size, height: size, borderRadius: "50%",
      background: G.sparkle,
      animation: `svaraFloat ${duration}s ease-in ${delay}s infinite`,
      "--drift": `${drift}px`,
      opacity: 0, pointerEvents: "none",
    }} />
  );
}

const surroundStyles = `
  @keyframes svaraFloat {
    0%   { opacity:0; transform:translateY(0) translateX(0) scale(1); }
    15%  { opacity:0.85; }
    80%  { opacity:0.15; }
    100% { opacity:0; transform:translateY(-130px) translateX(var(--drift,0px)) scale(0.2); }
  }
  @keyframes svaraHeadlineIn {
    from { opacity:0; transform:translateY(-16px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes svaraSubIn {
    from { opacity:0; letter-spacing:0.5em; }
    to   { opacity:1; letter-spacing:0.35em; }
  }
`;

export default function SvaraBox({ onSelectCategory }) {
  const { isMobile, isWide } = useResponsiveBox();
  const [isOpen, setIsOpen] = useState(false);
  const [particles, setParticles] = useState([]);
  const particleId = useRef(0);
  const cardRef = useRef(null);
  const lastScrollY = useRef(0);
  const isFirstIntersect = useRef(true);

  const W = isMobile ? 150 : isWide ? 320 : 220;
  const H = isMobile ? 105 : isWide ? 230 : 160;
  const D = isMobile ? 150 : isWide ? 320 : 220;

  const imgSizes = isMobile
    ? { dress: [75, 95], bag: [70, 70], earrings: [55, 55], shoes: [82, 55], rings: [65, 54] }
    : isWide
      ? { dress: [150, 190], bag: [140, 140], earrings: [110, 110], shoes: [165, 110], rings: [135, 115] }
      : { dress: [110, 140], bag: [100, 100], earrings: [80, 80], shoes: [120, 80], rings: [100, 84] };

  const items = isMobile
    ? [
        { key: "dress",    label: "dress",    delay: 0.55, tx:  -95, ty: -155, src: dress,    w: imgSizes.dress[0],    h: imgSizes.dress[1] },
        { key: "shoes",    label: "shoes",    delay: 0.62, tx:   -5, ty: -168, src: shoes,    w: imgSizes.shoes[0],    h: imgSizes.shoes[1] },
        { key: "bag", label: "bag", delay: 0.70, tx:   95, ty: -145, src: bag, w: imgSizes.bag[0], h: imgSizes.bag[1] },
        { key: "earrings",      label: "earrings",      delay: 0.85, tx:  -95, ty:  165, src: earrings,      w: imgSizes.earrings[0],      h: imgSizes.earrings[1] },
        { key: "rings",    label: "rings",    delay: 1.00, tx:   95, ty:  165, src: rings,    w: imgSizes.rings[0],    h: imgSizes.rings[1] },
      ]
    : [
        { key: "dress",    label: "dress",    delay: 0.55, tx: isWide ? -280 : -190, ty: isWide ? -190 : -140, src: dress,    w: imgSizes.dress[0],    h: imgSizes.dress[1] },
        { key: "shoes",    label: "shoes",    delay: 0.70, tx: isWide ? 280 : 190, ty: isWide ? -210 : -150, src: shoes,    w: imgSizes.shoes[0],    h: imgSizes.shoes[1] },
        { key: "bag",      label: "bag",      delay: 0.85, tx: isWide ? -290 : -200, ty: isWide ? 160 : 100, src: bag,      w: imgSizes.bag[0],      h: imgSizes.bag[1] },
        { key: "earrings",      label: "earrings",      delay: 0.62, tx: 0, ty: isWide ? -250 : -180, src: earrings,      w: imgSizes.earrings[0],      h: imgSizes.earrings[1] },
        { key: "rings",    label: "rings",    delay: 1.00, tx: isWide ? 150 : 95, ty: isWide ? 215 : 165, src: rings,    w: imgSizes.rings[0],    h: imgSizes.rings[1] },
      ];

  useEffect(() => {
    if (!document.querySelector("#svara-kf")) {
      const s = document.createElement("style");
      s.id = "svara-kf"; s.textContent = surroundStyles;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const id = particleId.current++;
      setParticles(prev => [...prev.slice(-25), {
        id,
        x: `${20 + Math.random() * 60}%`,
        y: `${30 + Math.random() * 40}%`,
        size: 1.5 + Math.random() * 2,
        duration: 4 + Math.random() * 4,
        delay: 0,
        drift: (Math.random() - 0.5) * 30,
      }]);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  const burst = () => {
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        const id = particleId.current++;
        setParticles(prev => [...prev.slice(-35), {
          id,
          x: `${40 + Math.random() * 20}%`,
          y: `${30 + Math.random() * 25}%`,
          size: 2 + Math.random() * 3,
          duration: 1.8 + Math.random() * 2,
          delay: 0,
          drift: (Math.random() - 0.5) * 60,
        }]);
      }, i * 60);
    }
  };

  const handleBoxClick = () => {
    burst();
    setIsOpen((open) => !open);
  };

  return (
    <div style={{
      width: "100%",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      fontFamily: "var(--font-family-primary)",
      touchAction: "manipulation",
      gap: 0,
      paddingTop: isMobile ? 96 : 112,
      paddingBottom: isMobile ? 32 : 48,
      boxSizing: "border-box",
    }}>

      {/* Radial light bloom */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: "80%", height: "55%",
        background: "radial-gradient(ellipse at 50% 0%, var(--color-overlay-gold-light) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "80%", height: "40%",
        background: "radial-gradient(ellipse at 50% 100%, var(--color-overlay-brown) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Watermark */}
      <div style={{
        position: "absolute", fontSize: isMobile ? "28vw" : "20vw",
        color: "var(--color-overlay-brown)", top: "60%", left: "50%",
        transform: "translate(-50%,-50%)", pointerEvents: "none",
        userSelect: "none", whiteSpace: "normal", zIndex: 0,
      }}>SVARA</div>

      {/* Particles */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
        {particles.map(p => <Particle key={p.id} {...p} />)}
      </div>

      {/* Editorial headline */}
      <div style={{
        position: "relative", zIndex: 20, width: "100%",
        textAlign: "center",
        animation: "svaraHeadlineIn 1s cubic-bezier(0.2,0.8,0.3,1) 0.1s both",
        flexShrink: 0, pointerEvents: "none",
        padding: isMobile ? "0 18px" : "0 28px",
      }}>
        <div
          className="sv-hero-brand"
          aria-label="You by Svara"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "min(100%, 1120px)",
            margin: "0 auto",
          }}
        >
          {/* <span
            aria-hidden="true"
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? "5px" : "9px",
              minWidth: 0,
              color: "var(--color-text-primary)",
            }}
          >
            <span style={{ width: "7px", height: "7px", background: "currentColor", clipPath: "polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)", flex: "0 0 auto" }} />
            <span style={{ height: "1px", background: "currentColor", opacity: 0.72, flex: 1 }} />
          </span> */}

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: isMobile ? "10px" : "clamp(18px, 2.2vw, 34px)",
              whiteSpace: "nowrap",
              color: "var(--color-text-primary)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-family-accent)",
                fontSize: isMobile ? "clamp(2.15rem, 10vw, 2.75rem)" : "clamp(2.5rem, 4vw, 3.5rem)",
                fontWeight: 400,
                letterSpacing: "0.01em",
                lineHeight: 0.95,
              }}
            >
              YOU
            </span>
            <span
              style={{
                fontFamily: "var(--font-family-accent)",
                fontSize: isMobile ? "1.15rem" : "clamp(1.35rem, 2vw, 1.75rem)",
                fontWeight: 400,
                lineHeight: 1,
              }}
            >
              ×
            </span>
            <span
              style={{
                fontFamily: "Holimount, Georgia, serif",
                fontSize: isMobile ? "clamp(2.5rem, 12vw, 3.25rem)" : "clamp(3rem, 5vw, 4.25rem)",
                fontWeight: 400,
                lineHeight: 0.8,
                transform: "translateY(0.08em)",
              }}
            >
              Svara
            </span>
          </div>

          {/* <span
            aria-hidden="true"
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? "5px" : "9px",
              minWidth: 0,
              color: "var(--color-text-primary)",
            }}
          >
            <span style={{ height: "1px", background: "currentColor", opacity: 0.72, flex: 1 }} />
            <span style={{ width: "7px", height: "7px", background: "currentColor", clipPath: "polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)", flex: "0 0 auto" }} />
          </span> */}
        </div>
        <div style={{
          fontFamily: "var(--font-family-primary)",
          fontSize: "0.75rem",
          fontWeight: 400,
          letterSpacing: isMobile ? "0.28em" : "0.38em",
          color: "var(--color-text-primary)",
          marginTop: isMobile ? 18 : 22,
          animation: "svaraSubIn 1.2s cubic-bezier(0.2,0.8,0.3,1) 0.3s both",
        }}>WEAR YOUR VOICE</div>
        <div
          aria-hidden="true"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: isMobile ? "10px" : "18px",
            width: isMobile ? "min(78%, 260px)" : "min(32vw, 420px)",
            margin: isMobile ? "24px auto 18px" : "28px auto 24px",
            color: "var(--color-text-primary)",
          }}
        >
          <span style={{ height: "1px", background: "currentColor", opacity: 0.55 }} />
          <span style={{ width: "9px", height: "9px", background: "currentColor", clipPath: "polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)" }} />
          <span style={{ height: "1px", background: "currentColor", opacity: 0.55 }} />
        </div>
        <div style={{
          fontFamily: "var(--font-family-accent)",
          fontSize: "1rem",
          fontWeight: 400,
          fontStyle: "italic",
          color: "var(--color-text-primary)",
          lineHeight: 1.5,
          maxWidth: "920px",
          margin: "0 auto",
          animation: "svaraSubIn 1.2s cubic-bezier(0.2,0.8,0.3) 0.45s both",
        }}>Tap any item on the box to open that section in the builder.</div>
      </div>

      {/* Stage */}
      <div style={{
        position: "relative", flexShrink: 0, zIndex: 10,
          width: "100%",
          maxWidth: isMobile ? 600 : isWide ? 1000 : 640,
          height: isOpen
            ? (isMobile ? "clamp(520px, 96vw, 600px)" : isWide ? "clamp(620px, 42vw, 760px)" : 520)
            : (isMobile ? "clamp(340px, 68vw, 420px)" : isWide ? "clamp(480px, 34vw, 560px)" : 390),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: isOpen ? (isMobile ? 120 : 0) : 0,
        boxSizing: "border-box",
        transition: "height 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
      }}>
        {/* Glow bloom */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: isOpen ? "translate(-50%,-50%) scale(1)" : "translate(-50%,-50%) scale(0)",
          width: isMobile ? 300 : 480, height: isMobile ? 300 : 480,
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--color-overlay-gold-accent) 0%, var(--color-overlay-gold-dark) 40%, transparent 70%)",
          opacity: isOpen ? 1 : 0,
          transition: "transform 1.2s cubic-bezier(0.2,0.8,0.3,1) 0.3s, opacity 1s ease 0.3s",
          pointerEvents: "none", zIndex: 1,
        }} />

        {/* Product items */}
        {items.map(item => (
          <ItemCard
            key={item.key}
            isOpen={isOpen}
            label={item.label}
            delay={item.delay}
            targetX={item.tx}
            targetY={item.ty}
            onClick={() => onSelectCategory?.(
              item.key === "earrings" || item.key === "rings" ? "acc" : item.key
            )}
          >
            <ProductImage src={item.src} alt={item.label} width={item.w} height={item.h} />
          </ItemCard>
        ))}

        {/* 3D Box */}
        <div
          ref={cardRef}
          onClick={handleBoxClick}
          style={{
            position: "relative", zIndex: 10,
            perspective: isMobile ? 600 : 900,
            perspectiveOrigin: "50% 40%",
            cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <div style={{
            transformStyle: "preserve-3d",
            transform: isOpen
              ? `rotateX(14deg) rotateY(-22deg) scale(${isMobile ? 1.05 : 1.03})`
              : `rotateX(12deg) rotateY(-18deg)`,
            transition: "transform 0.5s ease",
          }}>
            <Box3D isOpen={isOpen} W={W} H={H} D={D} />
          </div>
        </div>
      </div>
    </div>
  );
}
