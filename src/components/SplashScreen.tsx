"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const splashKey = "makaziflow-splash-seen";
    if (window.sessionStorage.getItem(splashKey) === "1") return;
    window.sessionStorage.setItem(splashKey, "1");
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="makaziflow-splash" aria-label="MakaziFlow">
      <div className="makaziflow-splash-logo">
        <img src="/makaziflow-logo.svg" alt="MakaziFlow — Property Management Made Simple" />
      </div>
      <style jsx>{`
        .makaziflow-splash {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 28px;
          background: #ffffff;
          animation: splash-out 4s ease forwards;
          pointer-events: none;
        }
        .makaziflow-splash-logo {
          width: min(100%, 680px);
          animation: logo-intro 4s cubic-bezier(.2,.75,.25,1) both;
        }
        .makaziflow-splash-logo img {
          display: block;
          width: 100%;
          height: auto;
        }
        @keyframes logo-intro {
          0% { opacity: 0; transform: scale(.88); filter: blur(7px); }
          18% { opacity: 1; transform: scale(1.025); filter: blur(0); }
          32%, 82% { opacity: 1; transform: scale(1); filter: drop-shadow(0 8px 18px rgba(8,31,76,.10)); }
          100% { opacity: 0; transform: scale(1.035); filter: blur(2px); }
        }
        @keyframes splash-out {
          0%, 84% { opacity: 1; }
          100% { opacity: 0; visibility: hidden; }
        }
        @media (prefers-reduced-motion: reduce) {
          .makaziflow-splash, .makaziflow-splash-logo { animation-duration: 4s; }
        }
      `}</style>
    </div>
  );
}
