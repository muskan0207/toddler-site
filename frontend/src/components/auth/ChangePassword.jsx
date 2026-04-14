import React, { useState } from "react";
import { Card, Form, Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./ChangePassword.css";

const ChangePassword = () => {
  const navigate = useNavigate();
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      alert("Please fill all fields! 😊");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords don't match! 🤔");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      alert("Password should be at least 6 characters! 🔒");
      return;
    }
    alert("Password changed successfully! 🎉");
    navigate("/profile");
  };

  return (
    <Container className="change-password-container">
      <Button 
        variant="outline-light" 
        onClick={() => navigate("/profile")}
        className="corner-back-btn"
      >
        ← Back
      </Button>
      
      <Card className="change-password-card">
        <Card.Body>
          <div className="change-password-header">
            <h1 className="change-password-title">🔐 Change Password</h1>
            <p className="change-password-subtitle">Keep your account secure! 🛡️</p>
          </div>

          <Form className="change-password-form">
            <Form.Group className="mb-3">
              <Form.Label>🔒 Current Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter current password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                className="fun-input"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>🆕 New Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter new password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                className="fun-input"
              />
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label>✅ Confirm Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Confirm new password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                className="fun-input"
              />
            </Form.Group>
            
            <Button onClick={handleChangePassword} className="fun-btn update-btn">
              🔄 Update Password
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ChangePassword;