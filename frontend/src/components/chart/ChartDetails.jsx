import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ChartDetails.css";

function ChartDetails() {
  const { topic } = useParams();
  const navigate = useNavigate();

  return (
    <div className="chart-detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>⬅ Back</button>
      <h1 className="chart-title">{topic.replace(/-/g, " ")} Chart</h1>
      <div className="chart-image-container">
        <img 
          src={`/images/${topic}.jpg`} 
          alt={topic} 
          className="chart-image"
          onError={(e) => e.target.src="/images/default.jpg"} // Fallback image
        />
      </div>
    </div>
  );
}

export default ChartDetails;
