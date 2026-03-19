import React from "react";
import CertificateCard from "./CertificateCard";
import { deduplicateCertificates } from "../utils/helpers";
import "../styles/CertificatesSection.css";

const CertificatesSection = ({ certificates }) => {
  const unique = deduplicateCertificates(certificates);

  return (
    <div className="certs-section">
      <div className="certs-header">
        <div className="certs-header-left">
          <span className="certs-icon">🎓</span>
          <div>
            <h2 className="certs-title">Certificates</h2>
            <p className="certs-sub">Your earned credentials · Click any card to view details</p>
          </div>
        </div>
        <div className="certs-count-chip">
          <span>{unique.length}</span>
          <span>Earned</span>
        </div>
      </div>

      {unique.length === 0 ? (
        <div className="certs-empty">
          <span className="certs-empty-icon">🎯</span>
          <p>Complete a course to earn your first certificate!</p>
        </div>
      ) : (
        <div className="certs-grid">
          {unique.map((cert) => (
            <CertificateCard key={cert.id} cert={cert} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CertificatesSection;