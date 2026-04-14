import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
import Navbar from "../navbar/CustomNavbar";
import Menu from "../menu/Menu";
import "./Music.css";
import { FaHeart, FaRandom } from "react-icons/fa";

import { musicList } from "../../data/musicData";
import { useFavorites } from "../../hooks/useFavorites";

function Music() {  
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showFavOnly, setShowFavOnly] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();
  const navigate = useNavigate();

  const handleShuffle = () => {
    const list = selectedCategory === "All" ? musicList : musicList.filter(t => t.category === selectedCategory);
    const randomIndex = Math.floor(Math.random() * list.length);
    const globalIndex = musicList.indexOf(list[randomIndex]);
    navigate(`/player/${globalIndex}?shuffle=true`);
  };

  const filteredMusic = musicList
    .map((track, index) => ({ ...track, globalIndex: index }))
    .filter(track => selectedCategory === "All" || track.category === selectedCategory)
    .filter(track => !showFavOnly || favorites.includes(track.title));

  return (
    <div>
      <Navbar />
      <Menu />
      <Container className="mt-4">
        <h2 className="music-heading">🎵 Music Fun 🎶</h2>

        <div className="category-buttons">
          {["All", "Rhymes", "Stories", "Songs"].map(category => (
            <button key={category} className={`category-button ${selectedCategory === category ? "active" : ""}`} onClick={() => setSelectedCategory(category)}>
              {category}
            </button>
          ))}
          <button className={`category-button ${showFavOnly ? "active" : ""}`} onClick={() => setShowFavOnly(!showFavOnly)}>
            <FaHeart /> Favorites
          </button>
          <button className="category-button shuffle-btn" onClick={handleShuffle}>
            <FaRandom /> Shuffle
          </button>
        </div>

        <div className="music-grid">
          {filteredMusic.map((track) => (
            <div key={track.globalIndex} className="music-card" onClick={() => navigate(`/player/${track.globalIndex}`)}>
              <div className="fav-btn" onClick={(e) => { e.stopPropagation(); toggleFavorite(track.title); }}>
                <FaHeart color={favorites.includes(track.title) ? "red" : "#ccc"} />
              </div>
              <img src={track.poster} alt={track.title} className="music-poster" />
              <h5 className="music-title">{track.title}</h5>
              <p className="category-label">{track.category}</p>
            </div>
          ))}
          {filteredMusic.length === 0 && <p className="no-fav">No favorites yet! ❤️ some songs.</p>}
        </div>
      </Container>
    </div>
  );
}

export default Music;
