import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../navbar/CustomNavbar";
import Menu from "../menu/Menu";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Chart.css";

function Chart() {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedName, setSelectedName] = useState("");
  const [zoom, setZoom] = useState(1);

  const chartItems = [
    "Colors", "Shapes", "Numbers", "Animals", "Fruits", "Vegetables",
    "Flowers", "Birds", "Vehicles", "Food items", "Season", "Emotions",
    "Weather", "Month", "Body Parts", "Week"
  ];

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  };

  const openImage = (item) => {
    setSelectedImage(`/images/${item.toLowerCase().replace(/\s/g, "-")}-large.jpg`);
    setSelectedName(item);
    setZoom(1);
    speak(item);
  };

  const closeModal = () => {
    window.speechSynthesis.cancel();
    setSelectedImage(null);
    setSelectedName("");
    setZoom(1);
  };

  return (
    <div className="chart">
      <Navbar />
      <Menu />
      <div className="chart-wrapper">
        <div className="chart-heading-container">
          <h1 className="chart-heading">🎨 Fun Charts 🧸</h1>
        </div>
        <div className="grid-container">
          {chartItems.map((item, index) => (
            <div key={index} className="grid-item-wrapper">
              <div className="grid-item" onClick={() => openImage(item)}>
                <img 
                  src={`/images/${item.toLowerCase().replace(/\s/g, "-")}-small.jpg`} 
                  alt={item} 
                  className="grid-image"
                  onError={(e) => e.target.src="/images/default.jpg"}
                />
              </div>
              <p className="grid-label">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {selectedImage && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="close-button" onClick={closeModal}>&times;</span>
            <div className="modal-header-row">
              <p className="modal-title">{selectedName}</p>
              <button className="speak-btn" onClick={() => speak(selectedName)}>🔊 Speak</button>
            </div>
            <div className="zoom-controls">
              <button className="zoom-btn" onClick={() => setZoom(z => Math.max(0.5, +(z - 0.2).toFixed(1)))}>➖</button>
              <span className="zoom-level">{Math.round(zoom * 100)}%</span>
              <button className="zoom-btn" onClick={() => setZoom(z => Math.min(3, +(z + 0.2).toFixed(1)))}>➕</button>
            </div>
            <div className="modal-image-wrapper">
              <img src={selectedImage} alt="Enlarged" className="modal-image" style={{ transform: `scale(${zoom})` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chart;
