import React, { useRef, useState, useEffect } from "react";
import ColorPalette from "./ColorPalette";
import "./DrawAndColor.css";

const DrawAndColor = () => {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawColor, setDrawColor] = useState("#ff6b6b");
  const [fillMode, setFillMode] = useState(false);
  const [eraserMode, setEraserMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);

  const saveCanvasState = () => {
    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL();
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(dataURL);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const restoreCanvasState = (dataURL) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = dataURL;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 700;
    canvas.height = 500;
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctxRef.current = ctx;
    
    // Save initial state
    setTimeout(() => {
      saveCanvasState();
    }, 100);
  }, []);

  const startDrawing = (e) => {
    if (fillMode) return;
    setIsDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(x, y);
    ctxRef.current.strokeStyle = eraserMode ? "white" : drawColor;
    ctxRef.current.lineWidth = eraserMode ? 15 : 5;
  };
    
  const draw = (e) => {
    if (!isDrawing || fillMode) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    ctxRef.current.lineTo(x, y);
    ctxRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    ctxRef.current.closePath();
    saveCanvasState();
  };

  const undo = () => {
    if (historyStep > 0) {
      setHistoryStep(historyStep - 1);
      restoreCanvasState(history[historyStep - 1]);
    }
  };

  const redo = () => {
    if (historyStep < history.length - 1) {
      setHistoryStep(historyStep + 1);
      restoreCanvasState(history[historyStep + 1]);
    }
  };

  const fillColor = (e) => {
    if (!fillMode) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixelStack = [[x, y]];
    const startColor = getPixelColor(imageData, x, y);
    const fillColorRGBA = hexToRGBA(drawColor);

    if (colorsMatch(startColor, fillColorRGBA)) return;

    while (pixelStack.length) {
      const [currentX, currentY] = pixelStack.pop();
      if (currentX < 0 || currentX >= canvas.width || currentY < 0 || currentY >= canvas.height) continue;
      
      const currentColor = getPixelColor(imageData, currentX, currentY);
      if (!colorsMatch(currentColor, startColor)) continue;

      setPixelColor(imageData, currentX, currentY, fillColorRGBA);
      pixelStack.push(
        [currentX + 1, currentY], 
        [currentX - 1, currentY], 
        [currentX, currentY + 1], 
        [currentX, currentY - 1]
      );
    }

    ctx.putImageData(imageData, 0, 0);
    saveCanvasState();
  };

  const getPixelColor = (imageData, x, y) => {
    const index = (y * imageData.width + x) * 4;
    return [
      imageData.data[index],
      imageData.data[index + 1],
      imageData.data[index + 2],
      imageData.data[index + 3],
    ];
  };

  const setPixelColor = (imageData, x, y, color) => {
    const index = (y * imageData.width + x) * 4;
    imageData.data[index] = color[0];
    imageData.data[index + 1] = color[1];
    imageData.data[index + 2] = color[2];
    imageData.data[index + 3] = color[3];
  };

  const colorsMatch = (color1, color2) => {
    return color1.every((val, i) => val === color2[i]);
  };

  const hexToRGBA = (hex) => {
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b, 255];
  };

  return (
    <div className="draw-container">
      <h1 className="draw-title">🎨 Draw & Color Studio</h1>

      <div className="tool-section">
        <ColorPalette onColorSelect={setDrawColor} selectedColor={drawColor} />
        
        <div className="button-group">
          <button 
            className={`btn ${!fillMode && !eraserMode ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => { setFillMode(false); setEraserMode(false); }}
          >
            ✏️ Draw Mode
          </button>
          <button 
            className={`btn ${fillMode ? 'btn-warning' : 'btn-secondary'}`} 
            onClick={() => { setFillMode(true); setEraserMode(false); }}
          >
            🪣 Fill Tool
          </button>
          <button 
            className={`btn ${eraserMode ? 'btn-info' : 'btn-secondary'}`} 
            onClick={() => { setEraserMode(true); setFillMode(false); }}
          >
            🧽 Eraser
          </button>
        </div>
      </div>

      <div className="canvas-container">
        <canvas 
          ref={canvasRef} 
          className="drawing-canvas" 
          onMouseDown={startDrawing} 
          onMouseMove={draw} 
          onMouseUp={stopDrawing} 
          onMouseLeave={stopDrawing} 
          onClick={fillColor}
        />
      </div>

      <div className="controls-section">
        <div className="controls-title">Canvas Controls</div>
        <div className="button-group">
          <button 
            className="btn btn-info" 
            onClick={undo}
            disabled={historyStep <= 0}
          >
            ↩️ Undo
          </button>
          <button 
            className="btn btn-success" 
            onClick={redo}
            disabled={historyStep >= history.length - 1}
          >
            ↪️ Redo
          </button>
          <button 
            className="btn btn-danger" 
            onClick={() => { 
              const canvas = canvasRef.current;
              ctxRef.current.fillStyle = "white";
              ctxRef.current.fillRect(0, 0, canvas.width, canvas.height);
              setHistory([]);
              setHistoryStep(-1);
              saveCanvasState();
            }}
          >
            🗑️ Clear All
          </button>
        </div>
      </div>
    </div>
  );
};

export default DrawAndColor;