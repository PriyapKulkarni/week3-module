import React, { useState } from "react";
import { formatDate, getLevelConfig } from "../utils/helpers";
import "../styles/CertificateCard.css";

const CertificateCard = ({ cert }) => {
  const [flipped, setFlipped] = useState(false);
  const course = cert.courses || {};
  const lvl = getLevelConfig(course.level);

  const handleDownload = (e) => {
    e.stopPropagation();
    const link = cert.url || cert.certificate_url;
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }
    alert("No certificate URL available.");
  };

  return (
    <div
      className={`cert-wrap ${flipped ? "cert-wrap--flipped" : ""}`}
      onClick={() => setFlipped(!flipped)}
    >
      <div className="cert-inner">

        {/* ── FRONT ── */}
        <div className="cert-face cert-front">
          <div className="cert-corner cert-corner--tl" />
          <div className="cert-corner cert-corner--br" />
          <div className="cert-watermark">✦</div>

          <div className="cert-badge-icon">🎓</div>
          <p className="cert-top-label">Certificate of Completion</p>
          <h3 className="cert-course-name">{course.title || "Course"}</h3>

          <div className="cert-divider">
            <span />
            <span className="cert-divider-diamond">◆</span>
            <span />
          </div>

          <div className="cert-meta-row">
            <div className="cert-meta-item">
              <span className="cert-meta-label">Certificate No.</span>
              <span className="cert-meta-val cert-number">
                {cert.certificate_number || "—"}
              </span>
            </div>
            <div className="cert-meta-item">
              <span className="cert-meta-label">Issued On</span>
              <span className="cert-meta-val">
                {formatDate(cert.issued_at)}
              </span>
            </div>
          </div>

          <div
            className="cert-level-tag"
            style={{ background: lvl.bg, color: lvl.color }}
          >
            {lvl.label}
          </div>

          <p className="cert-flip-hint">Click to view details</p>
        </div>

        {/* ── BACK ── */}
        <div className="cert-face cert-back">
          <div className="cert-back-header">
            <span className="cert-back-icon">📜</span>
            <h4 className="cert-back-title">{course.title || "Course"}</h4>
          </div>

          <div className="cert-back-rows">
            <div className="cert-back-row">
              <span className="cbl">Certificate ID</span>
              <span className="cbv mono">
                {cert.certificate_number || "—"}
              </span>
            </div>

            <div className="cert-back-row">
              <span className="cbl">Certificate Code</span>
              <span className="cbv mono">
                {cert.certificate_code || "—"}
              </span>
            </div>

            <div className="cert-back-row">
              <span className="cbl">Issued At</span>
              <span className="cbv">{formatDate(cert.issued_at)}</span>
            </div>

            <div className="cert-back-row">
              <span className="cbl">Level</span>
              <span className="cbv">
                <span
                  className="cert-level-tag"
                  style={{ background: lvl.bg, color: lvl.color }}
                >
                  {lvl.label}
                </span>
              </span>
            </div>

            {course.description && (
              <div className="cert-back-row">
                <span className="cbl">About</span>
                <span className="cbv cert-desc-text">
                  {course.description}
                </span>
              </div>
            )}
          </div>

          {cert.certificate_url && (
            <button
              className="cert-download-btn"
              onClick={handleDownload}
              type="button"
            >
              Download Certificate
            </button>
          )}

          <p className="cert-flip-hint">Click to flip back</p>
        </div>

      </div>
    </div>
  );
};

export default CertificateCard;