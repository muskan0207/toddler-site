import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Navbar from "../navbar/CustomNavbar";
import Menu from "../menu/Menu";
import "./Trophies.css";

const ALL_TROPHIES = [
  { id: 'Perfect10', title: 'Perfect 10!', description: 'Score a perfect 10/10 on the Fun Quiz', icon: '🌟', color: '#ffb347' },
  { id: 'MemoryMaster', title: 'Memory Master', description: 'Complete the Emoji Memory Match Game', icon: '🧠', color: '#ff6b6b' },
  { id: 'MathLevel1', title: 'Addition Ace', description: 'Complete Math Level 1', icon: '➕', color: '#4facfe' },
  { id: 'MathLevel2', title: 'Subtraction Star', description: 'Complete Math Level 2', icon: '➖', color: '#00f2fe' },
  { id: 'MathLevel3', title: 'Math Master', description: 'Complete Math Level 3', icon: '✖️', color: '#96e6a1' },
  { id: 'MathGenius', title: 'Math Boss', description: 'Defeat the Math Boss Level!', icon: '👑', color: '#d4fc79' }
];

const Trophies = () => {
  const navigate = useNavigate();
  const [unlockedBadges, setUnlockedBadges] = useState([]);

  useEffect(() => {
    const badges = JSON.parse(localStorage.getItem('badges') || '[]');
    setUnlockedBadges(badges);
  }, []);

  return (
    <>
      <Navbar />
      <Menu />
      <Container className="trophy-room-container mt-4 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="trophy-room-title">🏆 Your Trophy Room 🏆</h2>
          <button className="btn btn-outline-light trophy-back-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>
        
        <Row className="justify-content-center">
          {ALL_TROPHIES.map(trophy => {
            const isUnlocked = unlockedBadges.includes(trophy.id);
            return (
              <Col md={4} sm={6} key={trophy.id} className="mb-4">
                <Card className={`trophy-card text-center ${isUnlocked ? 'unlocked' : 'locked'}`} 
                  style={{ background: isUnlocked ? `linear-gradient(135deg, ${trophy.color}88 0%, rgba(255,255,255,0.9) 100%)` : 'rgba(255,255,255,0.2)' }}
                >
                  <Card.Body className="p-4 d-flex flex-column align-items-center">
                    <div className="trophy-icon" style={{ filter: isUnlocked ? 'drop-shadow(0 0 15px rgba(255,215,0,0.8))' : 'grayscale(1) opacity(0.3)' }}>
                      {trophy.icon}
                    </div>
                    <Card.Title className="trophy-title mt-3">{trophy.title}</Card.Title>
                    <p className="trophy-desc text-muted mb-0">{trophy.description}</p>
                    <div className="mt-auto pt-3">
                        {!isUnlocked && <div className="locked-badge">🔒 Locked</div>}
                        {isUnlocked && <div className="unlocked-badge">✨ Unlocked!</div>}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Container>
    </>
  );
};

export default Trophies;
