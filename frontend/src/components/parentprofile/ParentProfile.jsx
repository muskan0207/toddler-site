import React, { useState, useEffect } from "react";
import { Card, Form, Button, ProgressBar, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./ParentProfile.css";
import boyavatar from "../../assets/avatars/boyavatar.jpg";
import girlavatar from "../../assets/avatars/girlavatar.jpg";
import pandaMascot from "../../assets/avatars/panda.jpg";

function ParentProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    avatar: boyavatar,
  });
  const [progress, setProgress] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const userAuth = localStorage.getItem('userAuth');
    if (!userAuth) {
      navigate('/login');
    } else {
      setIsAuthenticated(true);
      const savedProfile = localStorage.getItem('userProfile');
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
        calculateProgress(JSON.parse(savedProfile));
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    const updatedProfile = { ...profile, [e.target.name]: e.target.value };
    setProfile(updatedProfile);
    calculateProgress(updatedProfile);
  };

  const handleAvatarChange = (avatar) => {
    setProfile({ ...profile, avatar });
  };

  const calculateProgress = (profileData = profile) => {
    let completed = 0;
    if (profileData.name) completed += 50;
    if (profileData.email) completed += 50;
    setProgress(completed);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('userProfile', JSON.stringify(profile));
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  const handleSignOut = () => {
    localStorage.removeItem('userAuth');
    localStorage.removeItem('userProfile');
    navigate('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="profile-container">
      <Card className="profile-card">
        <Card.Body>
          <h2 className="text-center profile-title">Parent Profile</h2>
          <div className="avatar-selection">
            <img src={profile.avatar} alt="Avatar" className="selected-avatar" />
            <div className="avatar-options">
              <img
                src={boyavatar}
                alt="boyavatar"
                onClick={() => handleAvatarChange(boyavatar)}
                className={profile.avatar === boyavatar ? "active" : ""}
              />
              <img
                src={girlavatar}
                alt="girlavatar"
                onClick={() => handleAvatarChange(girlavatar)}
                className={profile.avatar === girlavatar ? "active" : ""}
              />
              <img
                src={pandaMascot}
                alt="pandamascot"
                onClick={() => handleAvatarChange(pandaMascot)}
                className={profile.avatar === pandaMascot ? "active" : ""}
              />
            </div>
          </div>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter your name"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
            </Form.Group>
            <ProgressBar now={progress} label={`${progress}% Complete`} className="progress-bar" />
            <Button variant="primary" type="submit" className="mt-3 w-100">
              Save Profile
            </Button>
          </Form>
          
          {/* Quiz Progress Section */}
          <div className="quiz-progress-section mt-4">
            <h5 className="progress-title">📊 Daily Quiz Progress</h5>
            <div className="progress-lines">
              {[1,2,3,4,5,6,7,8,9,10].map(day => {
                const completed = Math.floor(Math.random() * 100); // Demo data
                return (
                  <div key={day} className="progress-line-item">
                    <span className="day-label">Day {day}</span>
                    <div className="progress-line">
                      <div 
                        className="progress-fill" 
                        style={{width: `${completed}%`}}
                      ></div>
                    </div>
                    <span className="progress-percent">{completed}%</span>
                  </div>
                );
              })}
            </div>
          </div>
          {showAlert && <Alert variant="success" className="mt-3">Profile Updated Successfully! 🎉</Alert>}
          
          <Button 
            variant="outline-primary" 
            onClick={() => navigate("/change-password")}
            className="w-100 mt-3"
          >
            🔐 Change Password
          </Button>
          
          <div className="auth-section mt-4">
            <Button variant="danger" onClick={handleSignOut} className="w-100 signout-btn">
              🚪 Sign Out
            </Button>
          </div>
        </Card.Body>
      </Card>
      <img src={pandaMascot} alt="Panda Mascot" className="panda-mascot" />
    </div>
  );
}

export default ParentProfile;