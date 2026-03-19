import React from "react";
import "../styles/Loader.css";

const Loader = () => (
  <div className="loader-wrap">
    <div className="loader-ring" />
    <p className="loader-text">Loading your dashboard…</p>
  </div>
);

export default Loader;