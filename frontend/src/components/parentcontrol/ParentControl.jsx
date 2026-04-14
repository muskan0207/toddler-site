import React, { useState, useEffect } from "react";
import { Form, Button, Container, Row, Col, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./ParentControl.css";

const ParentControl = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [timeLimit, setTimeLimit] = useState(30);
  const [contentRestrictions, setContentRestrictions] = useState({
    Songs: true,
    Rhymes: true,
    Stories: true,
    Drawing: true,
    Quiz: true,
    Videos: true
  });
  const [showAlert, setShowAlert] = useState(false);
  
  // Dynamic Quiz History State
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    // Load Settings
    const saved = localStorage.getItem('parentSettings');
    if (saved) {
      const settings = JSON.parse(saved);
      setTimeLimit(settings.timeLimit || 30);
      setContentRestrictions(settings.contentRestrictions || {
        Songs: true, Rhymes: true, Stories: true, Drawing: true, Quiz: true, Videos: true
      });
    }

    // Load Quiz History
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    setQuizHistory(history);
  }, []);

  const handlePasswordSubmit = () => {
    const savedPassword = localStorage.getItem('parentPassword') || '1234';
    if (password === savedPassword) {
      setIsAuthenticated(true);
      setPassword("");
    } else {
      alert("Incorrect password!");
    }
  };

  const handleForgotPassword = () => {
    if (newPassword === confirmPassword && newPassword.length >= 4) {
      localStorage.setItem('parentPassword', newPassword);
      setShowForgotPassword(false);
      setNewPassword("");
      setConfirmPassword("");
      alert("Password changed successfully!");
    } else {
      alert("Passwords don't match or too short (min 4 characters)!");
    }
  };

  const handleRestrictionChange = (category) => {
    setContentRestrictions({
      ...contentRestrictions,
      [category]: !contentRestrictions[category],
    });
  };

  const handleSaveSettings = () => {
    localStorage.setItem('parentSettings', JSON.stringify({
      timeLimit,
      contentRestrictions
    }));
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  const resetToDefaults = () => {
    const defaultRestrictions = {
      Songs: true,
      Rhymes: true,
      Stories: true,
      Drawing: true,
      Quiz: true,
      Videos: true
    };
    setTimeLimit(30);
    setContentRestrictions(defaultRestrictions);
    
    // Also save resetting action and trigger the toast alert
    localStorage.setItem('parentSettings', JSON.stringify({
      timeLimit: 30,
      contentRestrictions: defaultRestrictions
    }));
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  if (!isAuthenticated) {
    if (showForgotPassword) {
      return (
        <Container className="parent-auth-container">
          <div className="glass-card auth-card">
            <Button 
              variant="outline-light" 
              onClick={() => setShowForgotPassword(false)}
              style={{ position: 'absolute', top: 15, right: 15, borderRadius: '50%', width: '40px', height: '40px' }}
            >
              ✕
            </Button>
            <div className="text-center">
              <div className="auth-icon">🔑</div>
              <h3 className="auth-title">Reset Pin</h3>
              <p className="auth-subtitle">Create a new local access pin</p>
              <Form.Control
                type="password"
                placeholder="New PIN (min 4)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="auth-input mb-3"
              />
              <Form.Control
                type="password"
                placeholder="Confirm PIN"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="auth-input mb-4"
              />
              <button className="glass-btn glass-btn-primary" onClick={handleForgotPassword}>
                Change PIN
              </button>
            </div>
          </div>
        </Container>
      );
    }

    return (
      <Container className="parent-auth-container">
        <div className="glass-card auth-card">
          <div className="text-center">
            <div className="auth-icon">🛡️</div>
            <h3 className="auth-title">Parental Controls</h3>
            <p className="auth-subtitle">Device Access PIN Required</p>
            <Form.Control
              type="password"
              placeholder="Enter PIN (Default: 1234)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input mb-4"
            />
            <button className="glass-btn glass-btn-primary" onClick={handlePasswordSubmit}>
              Unlock Controls
            </button>
            <div className="mt-3">
              <Button 
                variant="link" 
                onClick={() => setShowForgotPassword(true)}
                style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}
              >
                Forgot PIN?
              </Button>
            </div>
            <div className="mt-3">
              <Button 
                variant="link" 
                onClick={() => navigate('/')}
                style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}
              >
                ← Return to Games
              </Button>
            </div>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="parent-control-container flex-column">
      {showAlert && (
        <Alert variant="success" className="w-100 mb-4" style={{ borderRadius: '15px' }}>
          ✅ Settings saved and synced successfully!
        </Alert>
      )}
      
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center w-100 mb-4 px-2">
        <h2 style={{ color: 'white', fontWeight: 900, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>🛡️ Dashboard Controls</h2>
        <button className="glass-btn" style={{ width: 'auto' }} onClick={() => navigate(-1)}>
          ← Exit Dashboard
        </button>
      </div>

      <Row className="w-100">
        <Col lg={8}>
          <div className="glass-card p-4">
            
            {/* Time Management */}
            <div className="mb-5">
              <h4 className="section-title">⏱️ Time Management</h4>
              <Row>
                <Col md={7}>
                  <Form.Group>
                    <Form.Label className="control-label">Daily Device Time Limit</Form.Label>
                    <div className="d-flex flex-column gap-3">
                      <Form.Control
                        type="range"
                        min="10"
                        max="120"
                        value={timeLimit}
                        onChange={(e) => setTimeLimit(e.target.value)}
                      />
                      <div className="time-display">{timeLimit} minutes</div>
                    </div>
                  </Form.Group>
                </Col>
                <Col md={5} className="mt-md-0 mt-4">
                  <div>
                    <p className="control-label mb-3">Quick Presets</p>
                    <div className="d-flex gap-2 flex-wrap">
                      <button className="glass-btn" onClick={() => setTimeLimit(15)}>15m</button>
                      <button className="glass-btn" onClick={() => setTimeLimit(30)}>30m</button>
                      <button className="glass-btn" onClick={() => setTimeLimit(60)}>1h</button>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>

            {/* Content Controls */}
            <div>
              <h4 className="section-title">🎯 Content & Category Access</h4>
              <Row>
                {Object.entries(contentRestrictions).map(([category, allowed]) => (
                  <Col md={4} sm={6} key={category} className="mb-3">
                    <div 
                      className={`glass-toggle ${allowed ? 'enabled' : 'disabled'}`}
                      onClick={() => handleRestrictionChange(category)}
                    >
                      <div className="toggle-icon">
                        {category === 'Songs' && '🎵'}
                        {category === 'Rhymes' && '🎶'}
                        {category === 'Stories' && '📚'}
                        {category === 'Drawing' && '🎨'}
                        {category === 'Quiz' && '🧩'}
                        {category === 'Videos' && '📺'}
                      </div>
                      <div className="toggle-content w-100 d-flex justify-content-between align-items-center">
                        <h6>{category}</h6>
                        <Form.Check
                          type="switch"
                          id={`switch-${category}`}
                          checked={allowed}
                          readOnly
                        />
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>

            {/* Action Buttons */}
            <div className="d-flex gap-3 justify-content-center mt-5">
              <button 
                className="glass-btn glass-btn-primary px-5"
                onClick={handleSaveSettings}
              >
                💾 Apply Settings
              </button>
              <button 
                className="glass-btn glass-btn-warning px-5"
                onClick={resetToDefaults}
              >
                🔄 Reset Config
              </button>
            </div>
          </div>
        </Col>

        <Col lg={4}>
          {/* Dynamic Quiz Data */}
          <div className="glass-card p-4">
            <h4 className="section-title" style={{ fontSize: '1.25rem' }}>🎓 Recent Quiz Results</h4>
            {quizHistory.length === 0 ? (
              <p className="no-data">No quizzes played yet! Encourage them to try some out.</p>
            ) : (
              quizHistory.slice(0, 5).map((record, idx) => (
                <div key={idx} className="history-item">
                  <div>
                     <span className="me-2">🧩</span>
                     <span className="history-date">
                       {new Date(record.date).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                     </span>
                  </div>
                  <div className="history-score">
                    {record.score}/{record.total}
                  </div>
                </div>
              ))
            )}
            {quizHistory.length > 5 && (
               <p className="text-center mt-3" style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>
                 Showing last 5 quizzes
               </p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="glass-card p-4">
             <h4 className="section-title" style={{ fontSize: '1.25rem' }}>📊 Lifetime Overview</h4>
             <div className="stat-item">
                <div className="stat-icon">🎓</div>
                <div>
                  <h6>Total Quizzes Played</h6>
                  <p>{quizHistory.length}</p>
                </div>
             </div>
             {quizHistory.length > 0 && (
                <div className="stat-item">
                  <div className="stat-icon">📈</div>
                  <div>
                    <h6>Average Score</h6>
                    <p>
                      {Math.round(quizHistory.reduce((acc, curr) => acc + (curr.score/curr.total)*100, 0) / quizHistory.length)}%
                    </p>
                  </div>
                </div>
             )}
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default ParentControl;