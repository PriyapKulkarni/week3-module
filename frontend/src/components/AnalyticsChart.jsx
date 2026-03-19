import React from "react";

const AnalyticsChart = ({ courses, lessonProgress }) => {
  return (
    <div className="card">
      <h3>📈 Learning Overview</h3>
      <p>Total Courses: {courses.length}</p>
      <p>Total Progress Entries: {lessonProgress.length}</p>
    </div>
  );
};

export default AnalyticsChart;