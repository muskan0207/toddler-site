import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';
import Navbar from '../navbar/CustomNavbar';
import './MemoryMatch.css';

const EMOJIS = ['🚀', '🛸', '🛰️', '🌍', '☄️', '🌟', '🌙', '👨‍🚀'];

const MemoryMatch = () => {
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isGameWon, setIsGameWon] = useState(false);
  const [windowDimensions, setWindowDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    initializeGame();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const initializeGame = () => {
    const shuffledCards = [...EMOJIS, ...EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji }));
    setCards(shuffledCards);
    setFlippedIndices([]);
    setMatchedPairs([]);
    setMoves(0);
    setIsGameWon(false);
  };

  const handleCardClick = (index) => {
    if (flippedIndices.length === 2 || flippedIndices.includes(index) || matchedPairs.includes(cards[index].emoji)) {
      return;
    }

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    if (newFlippedIndices.length === 2) {
      setMoves(m => m + 1);
      const [firstIndex, secondIndex] = newFlippedIndices;
      
      if (cards[firstIndex].emoji === cards[secondIndex].emoji) {
        setMatchedPairs(prev => {
          const newPairs = [...prev, cards[firstIndex].emoji];
          if (newPairs.length === EMOJIS.length) {
            handleWin();
          }
          return newPairs;
        });
        setFlippedIndices([]);
      } else {
        setTimeout(() => {
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  const handleWin = () => {
    setIsGameWon(true);
    // Give badge
    const badges = JSON.parse(localStorage.getItem('badges') || '[]');
    if (!badges.includes('MemoryMaster')) {
      badges.push('MemoryMaster');
      localStorage.setItem('badges', JSON.stringify(badges));
    }
  };

  return (
    <>
      <Navbar />
      {isGameWon && <Confetti width={windowDimensions.width} height={windowDimensions.height} />}
      <Container className="memory-game-container mt-4 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="title-text">🧠 Memory Match</h2>
          <Button variant="light" className="modern-back-btn" onClick={() => navigate('/')}>
            ← Back
          </Button>
        </div>

        <Row className="mb-4 text-center">
          <Col>
            <div className="stats-board">
              <span className="stat-pill">Moves: {moves}</span>
              <span className="stat-pill">Matches: {matchedPairs.length} / {EMOJIS.length}</span>
              <Button variant="warning" className="restart-btn" onClick={initializeGame}>
                ↻ Restart
              </Button>
            </div>
          </Col>
        </Row>

        {isGameWon && (
          <div className="win-banner">
            <h3>🎉 You did it! 🎉</h3>
            <p>You unlocked the <strong>Memory Master</strong> Trophy!</p>
            <Button variant="success" onClick={() => navigate('/trophies')}>Go to Trophy Room</Button>
          </div>
        )}

        <div className="card-grid">
          {cards.map((card, index) => {
            const isFlipped = flippedIndices.includes(index) || matchedPairs.includes(card.emoji);
            const isMatched = matchedPairs.includes(card.emoji);
            return (
              <div 
                key={card.id} 
                className={`memory-card ${isFlipped ? 'flipped' : ''} ${isMatched ? 'matched' : ''}`}
                onClick={() => handleCardClick(index)}
              >
                <div className="card-inner">
                  <div className="card-front">
                    ❓
                  </div>
                  <div className="card-back">
                    {card.emoji}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </>
  );
};

export default MemoryMatch;
