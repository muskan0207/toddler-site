import React from "react";
import "./ColorPalette.css";

const colors = [
  "#FF595E", "#FF924C", "#FFCA3A", "#8AC926", "#1982C4", "#6A4C93",
  "#FFD700", "#A020F0", "#008000", "#DC143C", "#40E0D0", "#FF4500",
  "#1E90FF", "#FF69B4", "#A52A2A", "#000000", "#FFFFFF", "#B0E0E6",
  "#FFA500", "#228B22"
];

const ColorPalette = ({ onColorSelect }) => {
  return (
    <div className="color-palette">
      {colors.map((color, index) => (
        <div
          key={`${color}-${index}`} // Unique key with color + index
          className="color-block"
          style={{ backgroundColor: color }}
          onClick={() => onColorSelect(color)}
        />
      ))}
    </div>
  );
};

export default ColorPalette;
