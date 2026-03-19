import React, { useState } from "react";
import { getLevelConfig, formatDate, MILESTONE_STEPS } from "../utils/helpers";
import "../styles/ProgressCard.css";

const Ring = ({ pct, size = 60, stroke = 5 }) => {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 100 ? "#2cb88a" : pct >= 60 ? "#7c5ce0" : pct >= 30 ? "#5aabff" : "#ffb89a";
  return (
    <svg width={size} height={size} className="ring-svg">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f0ecfa" strokeWidth={stroke} />
      <circle
        cx={size/2} cy={size/2} r={r}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)" }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fontSize={pct === 100 ? 10 : 11} fontWeight="700"
        fontFamily="'Nunito',sans-serif" fill={color}>
        {pct === 100 ? "✓" : `${pct}%`}
      </text>
    </svg>
  );
};

const MilestoneLine = ({ pct }) => (
  <div className="milestone-line">
    <div className="milestone-track">
      <div className="milestone-fill" style={{ width: `${pct}%` }} />
    </div>
    {MILESTONE_STEPS.map((step) => (
      <div
        key={step}
        className={`milestone-star ${pct >= step ? "lit" : ""}`}
        style={{ left: `${step}%` }}
        title={`${step}% milestone`}
      >
        {pct >= step ? "⭐" : "☆"}
      </div>
    ))}
  </div>
);

const ProgressCard = ({ enrollment, fallbackPercent = 0 }) => {
  const [expanded, setExpanded] = useState(false);
  const course = enrollment.courses || {};
  const lvl = getLevelConfig(course.level);
  const derived = Number(enrollment.progress_percentage ?? fallbackPercent ?? 0);
  const pct = Number(!isNaN(derived) ? derived : 0);
  const isCompleted = enrollment.status === "completed" || pct >= 100;

  return (
    <div className={`pcard ${isCompleted ? "pcard--done" : ""}`}>
      {isCompleted && (
        <div className="pcard-ribbon"><span>✓ Completed</span></div>
      )}
      <div className="pcard-top">
        <div className="pcard-thumb" style={{ background: `linear-gradient(135deg,${lvl.dot}55,${lvl.bg})` }}>
          <span>{course.level === "advanced" ? "🔥" : course.level === "intermediate" ? "⚡" : "🌱"}</span>
        </div>
        <div className="pcard-meta">
          <div className="pcard-badges">
            <span className="level-tag" style={{ background: lvl.bg, color: lvl.color }}>{lvl.label}</span>
            {isCompleted && <span className="done-glow">⭐</span>}
          </div>
          <h3 className="pcard-title">{course.title || "Course"}</h3>
          <p className="pcard-date">Enrolled {formatDate(enrollment.enrolled_at)}</p>
        </div>
        <Ring pct={pct} />
      </div>

      <div className="pcard-bar-wrap">
        <div className="pcard-bar-track">
          <div
            className="pcard-bar-fill"
            style={{
              width: `${pct}%`,
              background: isCompleted
                ? "linear-gradient(90deg,#8ed9b8,#2cb88a)"
                : "linear-gradient(90deg,#c5b8f8,#7c5ce0,#5aabff)",
            }}
          />
        </div>
        <div className="pcard-bar-meta">
          <span>{pct}% complete</span>
          <span className="pct-label">{pct}%</span>
        </div>
      </div>

      <MilestoneLine pct={pct} />

      <button className="pcard-toggle" onClick={() => setExpanded(!expanded)}>
        <span>{expanded ? "Hide details" : "View details"}</span>
        <span style={{ transform: expanded ? "rotate(90deg)" : "none", display: "inline-block", transition: "transform .2s" }}>›</span>
      </button>

      {expanded && (
        <p className="pcard-desc">{course.description || "No description available."}</p>
      )}
    </div>
  );
};

export default ProgressCard;