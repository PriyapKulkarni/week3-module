import React from "react";

const milestones = [25, 50, 75, 100];

const MilestoneTracker = ({ progress }) => {
  return (
    <div className="milestones">
      {milestones.map(m => (
        <div key={m} className="milestone">
          <div style={{ fontSize: "22px" }}>
            {progress >= m ? "⭐" : "☆"}
          </div>
          <div>
            {m === 100 ? "🏆 Completed" : `${m}%`}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MilestoneTracker;