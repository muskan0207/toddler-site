import React, { useState, useEffect } from 'react';
import './Cartoon.css';
import bubbleBackground from '../../assets/pictures/bubble.jpg'; // Ensure correct path
import bheem from '../../assets/pictures/cartoons/bheem.com.png';
import dora from "../../assets/pictures/cartoons/dora.png";
import doramon from "../../assets/pictures/cartoons/doramon.png";
import mickey from "../../assets/pictures/cartoons/mickey.png";
import oggy from "../../assets/pictures/cartoons/oggy.png";
import pokemon from "../../assets/pictures/cartoons/pokemon.png";
import princess from "../../assets/pictures/cartoons/princess.png";
import scooby from "../../assets/pictures/cartoons/scooby.png";
import simpsons from "../../assets/pictures/cartoons/simpsons.png";
import tom from "../../assets/pictures/cartoons/tom.png";

const cartoons = [
  { src: bheem, alt: "Bheem" },
  { src: dora, alt: "Dora" },
  { src: doramon, alt: "Doraemon" },
  { src: mickey, alt: "Mickey Mouse" },
  { src: oggy, alt: "Oggy" },
  { src: pokemon, alt: "Pokemon" },
  { src: princess, alt: "Princess" },
  { src: scooby, alt: "Scooby Doo" },
  { src: simpsons, alt: "Simpsons" },
  { src: tom, alt: "Tom & Jerry" }
];

function Cartoon() {
  const [colors, setColors] = useState(["#ff6600", "#ffcc00", "#33cc33", "#ff6699", "#3399ff"]);

  useEffect(() => {
    const interval = setInterval(() => {
      setColors((prevColors) => [...prevColors.sort(() => Math.random() - 0.5)]);
    }, 800); // Change colors every 0.8s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="cartoon-container">
      <div className="cartoon-header">
        <h2 className="cartoon-title">
          {"CARTOON WORLD".split("").map((letter, index) => (
            <span key={index} className="bouncy-letter" style={{ color: colors[index % colors.length] }}>
              {letter}
            </span>
          ))}
        </h2>
      </div>

      <div className="cartoon-book" style={{ backgroundImage: `url(${bubbleBackground})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="cartoon-stickers">
          {cartoons.map((cartoon, index) => (
            <div key={index} className="cartoon-item">
              <img src={cartoon.src} alt={cartoon.alt} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Cartoon;
