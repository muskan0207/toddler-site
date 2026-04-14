import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import './GameHub.css';

const GameHub = () => {
  const navigate = useNavigate();

  const games = [
    { id: 'memory', title: 'Memory Match', icon: '🀄', color: '#a18cd1', path: '/memory' },
    { id: 'math', title: 'Math Balloons', icon: '🎈', color: '#84fab0', path: '/math' },
    { id: 'trophies', title: 'Trophy Room', icon: '🏆', color: '#fccb90', path: '/trophies' },
  ];

  return (
    <Container className="game-hub-container mt-5 mb-5">
      <h2 className="hub-title text-center mb-4">🎮 Fun Games & Rewards! 🌟</h2>
      <Row className="justify-content-center">
        {games.map(game => (
          <Col lg={4} md={6} sm={12} key={game.id} className="mb-4">
            <Card 
              className="game-card text-center h-100" 
              style={{ background: `linear-gradient(135deg, ${game.color} 0%, rgba(255,255,255,0.9) 100%)` }}
              onClick={() => navigate(game.path)}
            >
              <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5">
                <div className="game-icon">{game.icon}</div>
                <Card.Title className="game-title">{game.title}</Card.Title>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default GameHub;
