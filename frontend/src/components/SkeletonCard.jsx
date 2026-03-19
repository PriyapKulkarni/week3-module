import React from "react";
import "../styles/Loader.css";

const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skel skel-thumb" />
    <div className="skel-body">
      <div className="skel skel-tag" />
      <div className="skel skel-title" />
      <div className="skel skel-bar" />
      <div className="skel skel-dots" />
    </div>
  </div>
);

export default SkeletonCard;