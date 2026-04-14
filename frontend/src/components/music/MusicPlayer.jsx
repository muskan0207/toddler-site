import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
import { FaHeart, FaRandom, FaStepForward, FaStepBackward } from "react-icons/fa";
import "./MusicPlayer.css";
import { musicList } from "../../data/musicData";
import { useFavorites } from "../../hooks/useFavorites";

function MusicPlayer() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentId, setCurrentId] = useState(Number(id));
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(new URLSearchParams(location.search).get("shuffle") === "true");
  const audioRef = useRef(null);
  const track = musicList[currentId];
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [currentId]);

  const getNextId = () => {
    if (isShuffle) return Math.floor(Math.random() * musicList.length);
    return (currentId + 1) % musicList.length;
  };

  const getPrevId = () => (currentId - 1 + musicList.length) % musicList.length;

  const handleEnded = () => setCurrentId(getNextId());

  const togglePlayPause = () => {
    if (isPlaying) { audioRef.current.pause(); }
    else { audioRef.current.play(); }
    setIsPlaying(!isPlaying);
  };

  const toggleFav = () => toggleFavorite(track.title);
  const isFav = favorites.includes(track.title);

  return (
    <Container className="music-player-container">
      <button className="back-button" onClick={() => navigate("/music")}>⬅️</button>
      <h2 className="music-title">🎶 {track.title} 🎵</h2>
      <img src={track.poster} alt={track.title} className="music-player-poster" />
      <audio ref={audioRef} controls onEnded={handleEnded}>
        <source src={track.url} type="audio/mpeg" />
      </audio>
      <div className="music-player-controls">
        <button className="ctrl-btn" onClick={() => setCurrentId(getPrevId())}><FaStepBackward /></button>
        <button className="play-pause-button" onClick={togglePlayPause}>{isPlaying ? "⏸ Pause" : "▶ Play"}</button>
        <button className="ctrl-btn" onClick={() => setCurrentId(getNextId())}><FaStepForward /></button>
        <button className={`ctrl-btn ${isShuffle ? "active-ctrl" : ""}`} onClick={() => setIsShuffle(!isShuffle)}><FaRandom /></button>
        <button className="ctrl-btn" onClick={toggleFav}><FaHeart color={isFav ? "red" : "#ccc"} /></button>
      </div>
    </Container>
  );
}

export default MusicPlayer;
