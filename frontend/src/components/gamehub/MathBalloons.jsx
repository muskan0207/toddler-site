import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, ProgressBar } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';
import { useAuth } from '@clerk/clerk-react';
import { progressAPI, trophyAPI } from '../../services/api';
import Navbar from '../navbar/CustomNavbar';
import './MathBalloons.css';

const BALLOON_COLORS = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fab1a0'];
const MASCOT = "🦉";

const LEVELS = [
  { id: 1, title: 'Level 1: Addition Ace', type: 'addition', maxScore: 5, badge: 'MathLevel1', color: '#74b9ff', top: '20%', left: '50%' },
  { id: 2, title: 'Level 2: Subtraction Star', type: 'subtraction', maxScore: 5, badge: 'MathLevel2', color: '#00f2fe', top: '40%', left: '20%' },
  { id: 3, title: 'Level 3: Math Master', type: 'mixed', maxScore: 8, badge: 'MathLevel3', color: '#55efc4', top: '65%', left: '70%' },
  { id: 'boss', title: 'Boss Level', type: 'boss', maxScore: 10, badge: 'MathGenius', color: '#ff7675', top: '85%', left: '40%' }
];

const generateProblem = (type) => {
  let num1, num2, answer, opLabel;
  
  if (type === 'addition') {
    num1 = Math.floor(Math.random() * 10) + 1;
    num2 = Math.floor(Math.random() * 10) + 1;
    answer = num1 + num2;
    opLabel = '+';
  } else if (type === 'subtraction') {
    num1 = Math.floor(Math.random() * 15) + 5;
    num2 = Math.floor(Math.random() * num1) + 1;
    answer = num1 - num2;
    opLabel = '-';
  } else if (type === 'mixed') {
    const isAdd = Math.random() > 0.5;
    if (isAdd) {
      num1 = Math.floor(Math.random() * 20) + 1;
      num2 = Math.floor(Math.random() * 20) + 1;
      answer = num1 + num2;
      opLabel = '+';
    } else {
      num1 = Math.floor(Math.random() * 20) + 10;
      num2 = Math.floor(Math.random() * num1) + 1;
      answer = num1 - num2;
      opLabel = '-';
    }
  } else if (type === 'boss') {
    // Multiplication or hard Add/Sub
    const rand = Math.random();
    if (rand < 0.5) {
      num1 = Math.floor(Math.random() * 6) + 1;
      num2 = Math.floor(Math.random() * 6) + 1;
      answer = num1 * num2;
      opLabel = '×';
    } else {
      num1 = Math.floor(Math.random() * 50) + 20;
      num2 = Math.floor(Math.random() * 30) + 1;
      answer = num1 - num2;
      opLabel = '-';
    }
  }

  // Generate options
  const options = [answer];
  while (options.length < 4) {
    let wrongAnswer = answer + (Math.floor(Math.random() * 10) - 5);
    if (wrongAnswer < 0 && type !== 'mixed' && type !== 'boss') wrongAnswer = Math.abs(wrongAnswer) + 1;
    if (!options.includes(wrongAnswer)) {
      options.push(wrongAnswer);
    }
  }
  options.sort(() => Math.random() - 0.5);

  return { text: `${num1} ${opLabel} ${num2} = ?`, answer, options };
};

const MathBalloons = () => {
  const navigate = useNavigate();
  const [view, setView] = [useState('roadmap')[0], useState('roadmap')[1]]; // just 'roadmap' or 'game'
  const [currentView, setCurrentView] = useState('roadmap');
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  
  useEffect(() => {
    setUnlockedBadges(JSON.parse(localStorage.getItem('badges') || '[]'));
  }, [currentView]);

  if (currentView === 'roadmap') {
    return (
      <div className="math-balloon-wrapper">
        <Navbar />
        <Container className="math-game-container mt-4 mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="title-text">🗺️ Math Adventure Map</h2>
            <Button variant="light" className="modern-back-btn" onClick={() => navigate('/')}>
              ← Hub
            </Button>
          </div>

          <div className="roadmap-area mt-4">
            {/* Draw connecting lines here - simplified with CSS paths */}
            <svg className="roadmap-path-svg" width="100%" height="100%">
               <path d="M 50% 20% C 20% 30%, 30% 35%, 20% 40% C 10% 50%, 80% 55%, 70% 65% C 60% 75%, 20% 80%, 40% 85%" 
                fill="none" stroke="#dfe6e9" strokeWidth="12" strokeDasharray="15, 10" strokeLinecap="round" />
            </svg>

            {LEVELS.map((lvl, index) => {
              // Level is unlocked if previous level's badge is in unlockedBadges
              // Level 1 is always unlocked
              const isFirst = index === 0;
              const prevLvlBadge = !isFirst ? LEVELS[index-1].badge : null;
              const isUnlocked = isFirst || unlockedBadges.includes(prevLvlBadge);
              const isCompleted = unlockedBadges.includes(lvl.badge);

              return (
                <div 
                  key={lvl.id} 
                  className={`roadmap-node ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`}
                  style={{ top: lvl.top, left: lvl.left }}
                  onClick={() => {
                    if (isUnlocked) {
                      setSelectedLevel(lvl);
                      setCurrentView('game');
                    }
                  }}
                >
                  <div className="node-icon" style={{ backgroundColor: isCompleted ? '#ffd32a' : (isUnlocked ? lvl.color : '#b2bec3') }}>
                    {isCompleted ? '⭐' : (isUnlocked ? lvl.id : '🔒')}
                  </div>
                  <div className="node-title">{lvl.title}</div>
                </div>
              );
            })}
          </div>
        </Container>
      </div>
    );
  }

  // GAME VIEW
  return <GameView level={selectedLevel} onBack={() => setCurrentView('roadmap')} />;
};


const GameView = ({ level, onBack }) => {
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [problem, setProblem] = useState(generateProblem(level.type));
  const [score, setScore] = useState(0);
  const [isGameWon, setIsGameWon] = useState(false);
  const [balloons, setBalloons] = useState([]);
  const [popFeedback, setPopFeedback] = useState(null);
  
  const [windowDimensions, setWindowDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    const handleResize = () => setWindowDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    resetGame();
    return () => window.removeEventListener('resize', handleResize);
  }, [level]);

  useEffect(() => {
    if (!isGameWon) {
      const isBoss = level.type === 'boss';
      const speedMultiplier = isBoss ? 0.6 : 1; 

      const newBalloons = problem.options.map((opt, index) => {
        return {
          id: `${Date.now()}-${index}`,
          value: opt,
          color: BALLOON_COLORS[index % BALLOON_COLORS.length],
          left: `${10 + (index * 20) + Math.random() * 10}%`,
          animationDuration: `${(10 + Math.random() * 8) * speedMultiplier}s`,
          animationDelay: `${Math.random() * 1.5}s`
        };
      });
      setBalloons(newBalloons);
    }
  }, [problem, isGameWon, level]);

  const resetGame = () => {
    setScore(0);
    setIsGameWon(false);
    setProblem(generateProblem(level.type));
    setPopFeedback(null);
  };

  const handlePop = (balloon, index) => {
    if (isGameWon) return;

    if (balloon.value === problem.answer) {
      setPopFeedback({ type: 'correct', x: balloon.left });
      const newScore = score + 1;
      setScore(newScore);

      if (newScore >= level.maxScore) {
        handleWin();
      } else {
        setTimeout(() => {
          setProblem(generateProblem(level.type));
          setPopFeedback(null);
        }, 600);
      }
    } else {
      setPopFeedback({ type: 'wrong', x: balloon.left });
      setTimeout(() => setPopFeedback(null), 600);
    }
    
    setBalloons(prev => prev.filter((_, i) => i !== index));
  };

  const handleWin = async () => {
    setIsGameWon(true);
    const badges = JSON.parse(localStorage.getItem('badges') || '[]');
    if (!badges.includes(level.badge)) {
      badges.push(level.badge);
      localStorage.setItem('badges', JSON.stringify(badges));
    }

    try {
      const token = await getToken();
      if (token) {
        await progressAPI.save({
          activityType: 'math_balloons',
          score: level.maxScore
        }, token);
        await trophyAPI.award({
          trophyId: level.badge,
          name: level.title,
          iconUrl: '🎈'
        }, token);
      }
    } catch(err) {
      console.error('Failed to sync math balloons progress:', err);
    }
  };

  return (
    <div className="math-balloon-wrapper">
      <Navbar />
      {isGameWon && <Confetti width={windowDimensions.width} height={windowDimensions.height} />}
      
      <Container className="math-game-container mt-4 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="title-text" style={{color: level.color}}>🎈 {level.title}</h2>
          <Button variant="light" className="modern-back-btn" onClick={onBack}>
            ← Map
          </Button>
        </div>

        <div className="progress-path-container mb-4">
          <div className="progress-track">
            <div 
              className="progress-fill" 
              style={{ width: `${(score / level.maxScore) * 100}%`, background: `linear-gradient(90deg, #fdcb6e 0%, ${level.color} 100%)` }}
            ></div>
            <div 
              className="mascot-marker"
              style={{ left: `calc(${(score / level.maxScore) * 100}% - 20px)` }}
            >
              {MASCOT}
            </div>
          </div>
          <div className="progress-text text-center mt-2 fw-bold">
            Score: {score} / {level.maxScore}
          </div>
        </div>

        {isGameWon ? (
          <div className="win-banner">
            <h3>🎉 Level Cleared! 🎉</h3>
            <p>You unlocked the <strong>{level.title.split(':')[1]}</strong> Trophy!</p>
            <div className="d-flex justify-content-center gap-3 mt-3">
              <Button variant="light" onClick={onBack}>Back to Map</Button>
              <Button variant="success" onClick={() => navigate('/trophies')}>Trophy Room</Button>
            </div>
          </div>
        ) : (
          <div className="game-area" style={{ background: level.type === 'boss' ? 'linear-gradient(180deg, #2d3436 0%, #d63031 100%)' : 'linear-gradient(to bottom, #81ecec 0%, #74b9ff 100%)' }}>
            <div className="problem-board">
              <span className="problem-text">{problem.text}</span>
            </div>

            <div className="balloon-sky">
              {balloons.map((b, i) => (
                <div 
                  key={b.id} 
                  className="balloon-item"
                  style={{ 
                    left: b.left, 
                    backgroundColor: b.color,
                    animationDuration: b.animationDuration,
                    animationDelay: b.animationDelay
                  }}
                  onClick={() => handlePop(b, i)}
                >
                   <div className="balloon-string"></div>
                   <span className="balloon-number">{b.value}</span>
                </div>
              ))}
              
              {popFeedback && (
                <div 
                  className={`pop-feedback ${popFeedback.type}`} 
                  style={{ left: popFeedback.x }}
                >
                  {popFeedback.type === 'correct' ? '🌟 +1' : '❌ Target missed!'}
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
};

export default MathBalloons;
