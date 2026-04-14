import React, { useState } from "react";
import { Nav } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import dataAnalyst from "../../assets/pictures/menupictures/data-analyst.png";
import playvideo from "../../assets/pictures/menupictures/play-video.png";
import education from "../../assets/pictures/menupictures/education.png";
import graphichart from "../../assets/pictures/menupictures/graphic-board.png";
import headphones from "../../assets/pictures/menupictures/headphones.png";

import "./Menu.css"; // Import CSS file

function Menu() {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);

  const menuItems = [
    { id: 1, src: playvideo, alt: "Play Video", path: "/youTube", label: "Videos" },
    { id: 2, src: education, alt: "Education", path: "/Drawing", label: "Drawing" },
    { id: 3, src: graphichart, alt: "Chart", path: "/chart", label: "Charts" },
    { id: 4, src: headphones, alt: "Music", path: "/music", label: "Music" },
    { id: 5, src: dataAnalyst, alt: "Quiz", path: "/quiz", label: "Quiz" },
  ];

  return (
    <Nav className="menu-container">
      {menuItems.map((item) => (
        <Nav.Item key={item.id} className="menu-item">
          <Nav.Link
            href="#"
            className="menu-link"
            onMouseEnter={() => setHovered(item.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => navigate(item.path)}
          >
            <img src={item.src} alt={item.alt} className="menu-icon" />
            <span className={`menu-label ${hovered === item.id ? "visible" : ""}`}>
              {item.label}
            </span>
          </Nav.Link>
        </Nav.Item>
      ))}
    </Nav>
  );
}

export default Menu;
