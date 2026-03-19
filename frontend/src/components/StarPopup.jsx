import React, { useEffect, useState, useRef } from "react";
import "../styles/StarPopup.css";

const COLORS = ["#ffe27a","#c5b8f8","#8ed9b8","#ffaec8","#93caff","#ffb89a"];

const StarPopup = ({ show, message, subtext, onClose }) => {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (show) {
      setVisible(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setVisible(false);
        setTimeout(() => onClose && onClose(), 350);
      }, 4000);
    }
    return () => clearTimeout(timerRef.current);
  }, [show, onClose]);

  if (!show && !visible) return null;

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    angle: (i / 20) * 360,
    delay: (i * 0.04).toFixed(2),
    size: (i % 3) + 5,
    dist: (i % 5) * 10 + 70,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div
      className={`star-overlay ${visible ? "in" : "out"}`}
      onClick={() => { setVisible(false); setTimeout(() => onClose && onClose(), 350); }}
    >
      <div className="star-card" onClick={(e) => e.stopPropagation()}>
        <div className="star-particles">
          {particles.map((p) => (
            <span key={p.id} className="star-particle" style={{
              "--angle": `${p.angle}deg`,
              "--dist": `${p.dist}px`,
              "--delay": `${p.delay}s`,
              "--size": `${p.size}px`,
              "--col": p.color,
            }} />
          ))}
        </div>
        <div className="star-rings">
          <div className="ring r1" /><div className="ring r2" /><div className="ring r3" />
        </div>
        <div className="star-icon">⭐</div>
        <div className="star-text">
          <p className="star-label">Achievement Unlocked</p>
          <h3 className="star-title">{message || "Milestone Reached!"}</h3>
          {subtext && <p className="star-sub">{subtext}</p>}
        </div>
        <button className="star-close" onClick={() => { setVisible(false); setTimeout(() => onClose && onClose(), 350); }}>✕</button>
        <div className="star-shimmer" />
      </div>
    </div>
  );
};

export default StarPopup;