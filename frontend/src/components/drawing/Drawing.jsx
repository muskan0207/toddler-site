import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import Draw from "./Draw";
import DrawAndColor from "./DrawAndColor";
import Color from "/src/components/drawing/Color.jsx"; // ✅ Fixed Import

import Navbar from "../navbar/CustomNavbar";
import Menu from "../menu/Menu";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Drawing.css";

function Drawing() {
  return (
    <div>
      <Navbar />
      <Menu />
      <div className="drawing-container">
        <h1 className="drawing-heading">🎨 Choose Your Mode 🖍️</h1>
        <div className="button-container">
          <Link to="/drawing/draw" className="btn btn-primary">✏️ Draw</Link>
          <Link to="/drawing/draw-and-color" className="btn btn-success">🎨 Draw & Color</Link>
          <Link to="/drawing/color" className="btn btn-warning">🖌️ Color Only</Link>
        </div>

        {/* ✅ Routes should match /drawing/* */}
        <Routes>
          <Route path="draw" element={<Draw />} />
          <Route path="draw-and-color" element={<DrawAndColor />} />
          <Route path="color" element={<Color />} />
        </Routes>
      </div>
    </div>
  );
}

export default Drawing;
