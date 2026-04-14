import React, { useState, useRef, useEffect } from "react";
import ColorPalette from "./ColorPalette";
import "./Color.css";

const images = [
  "/coloring/rainbow.png",
  "/coloring/tortoise.png",
  "/coloring/lion.png",
  "/coloring/bird.png",
  "/coloring/fish.png",
];

export default function ColoringPage() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [brushColor, setBrushColor] = useState("#ff6b6b");
  const [brushSize, setBrushSize] = useState(10);
  const [mode, setMode] = useState("brush");
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const isDrawing = useRef(false);

  useEffect(() => {
    const randomImage = images[Math.floor(Math.random() * images.length)];
    setSelectedImage(randomImage);
  }, []);
                  
  useEffect(() => {
    if (!selectedImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctxRef.current = ctx;

    const img = new Image();
    img.src = selectedImage;
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      saveToHistory();
    };
  }, [selectedImage]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    setHistory((prev) => [...prev, canvas.toDataURL()]);
    setRedoStack([]);
  };

  const undo = () => {
    if (history.length <= 1) return;
    setRedoStack((prev) => [history.pop(), ...prev]);
    restoreCanvas(history[history.length - 1]);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const redoImage = redoStack.shift();
    restoreCanvas(redoImage);
    setHistory((prev) => [...prev, redoImage]);
  };

  const restoreCanvas = (imageData) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const img = new Image();
    img.src = imageData;
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
  };

  const startDrawing = (e) => {
    if (mode === "brush") {
      isDrawing.current = true;
      const ctx = ctxRef.current;
      ctx.beginPath();
      ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    } else if (mode === "bucket") {
      fillColor(e);
    }
  };

  const draw = (e) => {
    if (!isDrawing.current || mode !== "brush") return;
    const ctx = ctxRef.current;
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing.current) {
      saveToHistory();
      isDrawing.current = false;
    }
  };

  const fillColor = (e) => {
    console.log("Fill color at:", e.nativeEvent.offsetX, e.nativeEvent.offsetY);
  };

  return (
    <div className="coloring-page">
      <h1 className="title">🎨 Creative Coloring Studio 🖍️</h1>

      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="canvas"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
        ></canvas>
      </div>

      <div className="toolbar">
        <ColorPalette 
          onColorSelect={setBrushColor} 
          selectedColor={brushColor}
        />

        <div className="brush-controls">
          <label>🖌️ Brush Size:</label>
          <input 
            type="range" 
            min="5" 
            max="30" 
            value={brushSize} 
            onChange={(e) => setBrushSize(e.target.value)}
            className="brush-slider"
          />
          <span className="brush-size-display">{brushSize}px</span>
        </div>

        <div className="tool-buttons">
          <button 
            onClick={() => setMode("brush")} 
            className={`tool-btn ${mode === "brush" ? "active-tool" : ""}`}
          >
            🖌️ Paint Brush
          </button>
          <button 
            onClick={() => setMode("bucket")} 
            className={`tool-btn ${mode === "bucket" ? "active-tool" : ""}`}
          >
            🪣 Fill Tool
          </button>
          <button 
            onClick={undo} 
            disabled={history.length <= 1}
            className="tool-btn"
          >
            ↩️ Undo
          </button>
          <button 
            onClick={redo} 
            disabled={redoStack.length === 0}
            className="tool-btn"
          >
            ↪️ Redo
          </button>
        </div>
      </div>

      <button 
        onClick={() => setSelectedImage(images[Math.floor(Math.random() * images.length)])} 
        className="new-image-btn"
      >
        🔄 New Coloring Page
      </button>
    </div>
  );
}
