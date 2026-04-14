import React, { useRef, useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import "./Draw.css";

const DRAWING_PROMPTS = ["Draw an Apple 🍎", "Draw a Car 🚗", "Draw a Sun ☀️", "Draw a Tree 🌳", "Draw a Star ⭐"];

const Draw = () => {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [model, setModel] = useState(null);
  const [recognizedItem, setRecognizedItem] = useState("");
  const [prompt, setPrompt] = useState(DRAWING_PROMPTS[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [drawingData, setDrawingData] = useState([]);
  const [trainingData, setTrainingData] = useState([]);

  const createModel = () => {
    const model = tf.sequential({
      layers: [
        tf.layers.conv2d({
          inputShape: [28, 28, 1],
          filters: 16,
          kernelSize: 3,
          activation: 'relu'
        }),
        tf.layers.maxPooling2d({ poolSize: 2 }),
        tf.layers.conv2d({ filters: 32, kernelSize: 3, activation: 'relu' }),
        tf.layers.maxPooling2d({ poolSize: 2 }),
        tf.layers.flatten(),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 64, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 5, activation: 'softmax' })
      ]
    });
    
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    return model;
  };

  const generateTrainingData = () => {
    const trainingSet = [];
    
    // Generate synthetic training data for each shape
    for (let shapeIndex = 0; shapeIndex < 5; shapeIndex++) {
      for (let sample = 0; sample < 20; sample++) {
        const canvas = document.createElement('canvas');
        canvas.width = 28;
        canvas.height = 28;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 28, 28);
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        
        const centerX = 14;
        const centerY = 14;
        
        switch (shapeIndex) {
          case 0: // Apple
            ctx.beginPath();
            ctx.arc(centerX, centerY + 2, 8, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 6);
            ctx.lineTo(centerX, centerY - 10);
            ctx.stroke();
            break;
            
          case 1: // Car
            ctx.strokeRect(centerX - 8, centerY, 16, 6);
            ctx.beginPath();
            ctx.arc(centerX - 4, centerY + 6, 2, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(centerX + 4, centerY + 6, 2, 0, 2 * Math.PI);
            ctx.stroke();
            break;
            
          case 2: // Sun
            ctx.beginPath();
            ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
            ctx.stroke();
            for (let i = 0; i < 8; i++) {
              const angle = (i * Math.PI) / 4;
              ctx.beginPath();
              ctx.moveTo(centerX + Math.cos(angle) * 7, centerY + Math.sin(angle) * 7);
              ctx.lineTo(centerX + Math.cos(angle) * 10, centerY + Math.sin(angle) * 10);
              ctx.stroke();
            }
            break;
            
          case 3: // Tree
            ctx.beginPath();
            ctx.arc(centerX, centerY - 4, 6, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.strokeRect(centerX - 1, centerY + 2, 2, 8);
            break;
            
          case 4: // Star
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
              const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
              const x = centerX + Math.cos(angle) * 8;
              const y = centerY + Math.sin(angle) * 8;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
            break;
        }
        
        const imageData = ctx.getImageData(0, 0, 28, 28);
        const pixels = [];
        for (let i = 0; i < imageData.data.length; i += 4) {
          pixels.push(imageData.data[i] < 128 ? 1 : 0);
        }
        
        trainingSet.push({ image: pixels, label: shapeIndex });
      }
    }
    
    return trainingSet;
  };

  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log("⏳ Loading TensorFlow model...");
        await tf.ready();
        
        try {
          const savedModel = await tf.loadLayersModel('localstorage://drawing-model');
          setModel(savedModel);
          console.log("✅ Loaded saved model!");
        } catch {
          const newModel = createModel();
          
          // Pre-train with synthetic data
          const syntheticData = generateTrainingData();
          const xs = tf.tensor4d(
            syntheticData.map(d => d.image),
            [syntheticData.length, 28, 28, 1]
          );
          const ys = tf.oneHot(
            tf.tensor1d(syntheticData.map(d => d.label), 'int32'),
            5
          );
          
          await newModel.fit(xs, ys, {
            epochs: 20,
            batchSize: 10,
            validationSplit: 0.2,
            verbose: 0
          });
          
          await newModel.save('localstorage://drawing-model');
          
          xs.dispose();
          ys.dispose();
          
          setModel(newModel);
          console.log("✅ Created and pre-trained model!");
        }
      } catch (error) {
        console.log("TensorFlow failed, using pattern-based recognition");
        setModel("pattern-based");
      }
    };
    loadModel();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctxRef.current = ctx;
  }, []);

  const getMousePos = (canvas, event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { 
      x: (event.clientX - rect.left) * scaleX, 
      y: (event.clientY - rect.top) * scaleY 
    };
  };

  const getTouchPos = (canvas, event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.touches[0].clientX - rect.left) * scaleX,
      y: (event.touches[0].clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const pos = e.type === 'touchstart' ? getTouchPos(canvasRef.current, e) : getMousePos(canvasRef.current, e);
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(pos.x, pos.y);
    setDrawingData(prev => [...prev, { x: pos.x, y: pos.y, type: 'start' }]);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const pos = e.type === 'touchmove' ? getTouchPos(canvasRef.current, e) : getMousePos(canvasRef.current, e);
    ctxRef.current.lineTo(pos.x, pos.y);
    ctxRef.current.stroke();
    setDrawingData(prev => [...prev, { x: pos.x, y: pos.y, type: 'draw' }]);
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    setIsDrawing(false);
    ctxRef.current.closePath();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    ctxRef.current.fillStyle = "white";
    ctxRef.current.fillRect(0, 0, canvas.width, canvas.height);
    setRecognizedItem("");
    setStatusMessage("");
    setDrawingData([]);
  };

  const autoSaveDrawing = async (recognizedName, actualPrompt) => {
    if (recognizedName === "Unknown") return;
    
    try {
      const canvas = canvasRef.current;
      const imageData = tf.browser.fromPixels(canvas, 1)
        .resizeBilinear([28, 28])
        .toFloat()
        .div(255);
      
      const labelIndex = DRAWING_PROMPTS.findIndex(p => p.toLowerCase().includes(actualPrompt.toLowerCase()));
      const imageArray = await imageData.data();
      
      setTrainingData(prev => [...prev, {
        image: imageArray,
        label: labelIndex
      }]);
      
      imageData.dispose();
      
      // Auto-train when we have enough data
      if (trainingData.length >= 10) {
        autoTrainModel();
      }
    } catch (error) {
      console.log("Auto-save failed");
    }
  };

  const autoTrainModel = async () => {
    if (trainingData.length < 10 || !model || typeof model !== 'object') return;
    
    try {
      const xs = tf.tensor4d(
        trainingData.map(d => Array.from(d.image)),
        [trainingData.length, 28, 28, 1]
      );
      
      const ys = tf.oneHot(
        tf.tensor1d(trainingData.map(d => d.label), 'int32'),
        5
      );
      
      await model.fit(xs, ys, {
        epochs: 3,
        batchSize: 2,
        validationSplit: 0.1,
        verbose: 0
      });
      
      await model.save('localstorage://drawing-model');
      
      xs.dispose();
      ys.dispose();
      
      // Clear training data to prevent memory issues
      setTrainingData([]);
    } catch (error) {
      console.log("Auto-training failed");
    }
  };

  const analyzeDrawing = () => {
    if (drawingData.length < 20) return "Unknown";
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    let filledPixels = 0;
    let topPixels = 0, middlePixels = 0, bottomPixels = 0;
    let leftPixels = 0, centerXPixels = 0, rightPixels = 0;
    let innerCircle = 0, outerRing = 0;
    let verticalLines = 0, horizontalLines = 0;
    let corners = 0, edges = 0;
    let circularPixels = 0;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      
      if (r < 200 || g < 200 || b < 200) {
        filledPixels++;
        const pixelIndex = i / 4;
        const x = pixelIndex % canvas.width;
        const y = Math.floor(pixelIndex / canvas.width);
        const distanceFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
        
        // Vertical regions (more precise)
        if (y < canvas.height * 0.33) topPixels++;
        else if (y < canvas.height * 0.67) middlePixels++;
        else bottomPixels++;
        
        // Horizontal regions
        if (x < canvas.width * 0.33) leftPixels++;
        else if (x < canvas.width * 0.67) centerXPixels++;
        else rightPixels++;
        
        // Radial analysis (stricter)
        if (distanceFromCenter < 60) innerCircle++;
        else if (distanceFromCenter > 120) outerRing++;
        
        // Line detection (stricter)
        if (Math.abs(x - centerX) < 10) verticalLines++;
        if (Math.abs(y - centerY) < 10) horizontalLines++;
        
        // Corner detection (for stars)
        if ((x < 50 && y < 50) || (x > canvas.width - 50 && y < 50) || 
            (x < 50 && y > canvas.height - 50) || (x > canvas.width - 50 && y > canvas.height - 50)) {
          corners++;
        }
        
        // Edge detection (for sun rays)
        if (x < 20 || x > canvas.width - 20 || y < 20 || y > canvas.height - 20) {
          edges++;
        }
        
        // Circular pattern detection
        if (distanceFromCenter > 50 && distanceFromCenter < 100) {
          circularPixels++;
        }
      }
    }
    
    // Require minimum drawing complexity
    if (filledPixels < 200) return "Unknown";
    
    const topRatio = topPixels / filledPixels;
    const middleRatio = middlePixels / filledPixels;
    const bottomRatio = bottomPixels / filledPixels;
    const innerRatio = innerCircle / filledPixels;
    const outerRatio = outerRing / filledPixels;
    const verticalRatio = verticalLines / filledPixels;
    const horizontalRatio = horizontalLines / filledPixels;
    const cornerRatio = corners / filledPixels;
    const edgeRatio = edges / filledPixels;
    const circularRatio = circularPixels / filledPixels;
    
    // STRICT RECOGNITION - Must meet specific criteria
    
    // 🍎 APPLE: Round, center-heavy, compact
    if (innerRatio > 0.6 && circularRatio > 0.2 && middleRatio > 0.4 && 
        topRatio < 0.6 && bottomRatio < 0.6) {
      return "Apple";
    }
    
    // 🚗 CAR: Bottom-heavy, horizontal, rectangular
    if (bottomRatio > 0.5 && horizontalRatio > 0.15 && 
        innerRatio < 0.7 && topRatio < 0.4) {
      return "Car";
    }
    
    // ☀️ SUN: Center + radiating edges
    if (innerRatio > 0.4 && edgeRatio > 0.25 && outerRatio > 0.2 && 
        (verticalRatio > 0.1 || horizontalRatio > 0.1)) {
      return "Sun";
    }
    
    // 🌳 TREE: Top-heavy with vertical trunk
    if (topRatio > 0.45 && verticalRatio > 0.2 && bottomRatio > 0.15 && 
        innerRatio < 0.8) {
      return "Tree";
    }
    
    // ⭐ STAR: Corner-heavy, pointed, spread out
    if (cornerRatio > 0.15 && outerRatio > 0.3 && edgeRatio > 0.2 && 
        innerRatio < 0.5) {
      return "Star";
    }
    
    return "Unknown";
  };

  const recognizeDrawing = async () => {
    if (!model) {
      setStatusMessage("⏳ Model is still loading, please wait...");
      setTimeout(() => setStatusMessage(""), 2000);
      return;
    }

    if (drawingData.length < 10) {
      setRecognizedItem("❌ Please draw something first!");
      return;
    }

    let recognizedName = "Unknown";

    if (model && typeof model === 'object' && model.predict) {
      let imageTensor;
      try {
        const canvas = canvasRef.current;
        imageTensor = tf.browser.fromPixels(canvas, 1)
          .resizeBilinear([28, 28])
          .expandDims()
          .toFloat()
          .div(255);
        
        const predictions = model.predict(imageTensor);
        const predictedClass = predictions.argMax(1).dataSync()[0];
        
        const parts = DRAWING_PROMPTS[predictedClass].split(" ");
        recognizedName = parts.length > 2 ? parts[2] : parts[parts.length - 1];
        
        predictions.dispose();
      } finally {
        if (imageTensor) imageTensor.dispose();
      }
    } else {
      recognizedName = analyzeDrawing();
    }

    setRecognizedItem(`✅ Recognized: ${recognizedName}`);

    if (window.speechSynthesis) {
      const speech = new SpeechSynthesisUtterance(`Recognized as ${recognizedName}`);
      window.speechSynthesis.speak(speech);
    }

    const promptParts = prompt.toLowerCase().split(" ");
    const promptName = promptParts.length > 2 ? promptParts[2] : promptParts[promptParts.length - 1];
    
    const cleanPromptName = promptName.replace("🍎", "").replace("🚗", "").replace("☀️", "").replace("🌳", "").replace("⭐", "").trim();
    
    if (recognizedName.toLowerCase().includes(cleanPromptName)) {
      setStatusMessage("🎉 Correct! Well done!");
      // Auto-save correct drawings for training
      autoSaveDrawing(recognizedName, cleanPromptName);
      setTimeout(() => {
        setStatusMessage("");
        changePrompt();
      }, 2000);
    } else {
      setStatusMessage("Try again! 😊");
      setTimeout(() => setStatusMessage(""), 2000);
    }
  };

  const changePrompt = () => {
    const currentIndex = DRAWING_PROMPTS.indexOf(prompt);
    const nextIndex = (currentIndex + 1) % DRAWING_PROMPTS.length;
    setPrompt(DRAWING_PROMPTS[nextIndex]);
    clearCanvas();
  };

  return (
    <div className="drawing-container">
      <h1 className="drawing-heading">{prompt}</h1>

      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="drawing-canvas"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ border: '2px solid #333', borderRadius: '10px', backgroundColor: 'white' }}
        />
      </div>

      <div className="button-container">
        <button className="btn btn-primary" onClick={recognizeDrawing}>
          🔍 Recognize Drawing
        </button>
        <button className="btn btn-danger" onClick={clearCanvas}>
          🗑️ Clear Canvas
        </button>
        <button className="btn btn-warning" onClick={changePrompt}>
          🔄 Next Challenge
        </button>
      </div>

      {recognizedItem && (
        <h2 className="recognized-text">{recognizedItem}</h2>
      )}
      {statusMessage && (
        <h2 className="status-message">{statusMessage}</h2>
      )}

    </div>
  );
};

export default Draw;