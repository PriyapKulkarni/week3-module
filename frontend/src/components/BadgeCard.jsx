import React from "react";
import "../styles/BadgeCard.css";

const BadgeCard = ({ badge, stats }) => {
  const current = stats?.[badge.type] || 0;
  const earned = current >= badge.need;
  const pct = Math.min(Math.round((current / badge.need) * 100), 100);

  return (
    <div
      className={`badge-card ${earned ? "badge-card--earned" : "badge-card--locked"}`}
      style={{ "--ba": badge.accent, "--bb": badge.bg }}
    >
      {earned && <div className="badge-glow" />}
      <div className="badge-icon-wrap">
        <div className="badge-icon-bg" />
        <span className="badge-icon">{badge.icon}</span>
        {earned && <div className="badge-check">✓</div>}
      </div>
      <div className="badge-info">
        <h4 className="badge-name">{badge.name}</h4>
        <p className="badge-desc">{badge.desc}</p>
        <div className="badge-prog-row">
          <div className="badge-prog-track">
            <div className="badge-prog-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="badge-count">{Math.min(current, badge.need)}/{badge.need}</span>
        </div>
      </div>
      {earned && <div className="badge-earned-tag">✨ Earned</div>}
    </div>
  );
};

export default BadgeCard;