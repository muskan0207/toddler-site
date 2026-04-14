import React, { useState } from "react";
import { Card, Form, Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useSignIn } from "@clerk/clerk-react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./ForgotPassword.css";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { isLoaded, signIn, setActive } = useSignIn();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!isLoaded) return;
    if (!email) {
      alert("Please enter your email! 📧");
      return;
    }
    
    setLoading(true);
    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      });
      alert("Reset code sent! Check your email 📧");
      setStep(2);
    } catch (error) {
      const msg = error.errors?.[0]?.longMessage || error.message || "Failed to send reset code!";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!isLoaded) return;
    if (!code || !newPassword || !confirmPassword) {
      alert("Please fill all fields! 😊");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("Passwords don't match! 🤔");
      return;
    }
    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters!");
      return;
    }

    setLoading(true);
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code,
        password: newPassword,
      });

      if (result.status === 'complete') {
        alert("Password reset successfully! 🎉");
        await setActive({ session: result.createdSessionId });
        navigate("/");
      } else {
        console.error(result);
      }
    } catch (error) {
      const msg = error.errors?.[0]?.longMessage || error.message || "Failed to reset password!";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="forgot-container">
      <Button 
        variant="outline-light" 
        onClick={() => navigate("/login")}
        className="corner-back-btn"
      >
        ← Back
      </Button>
      
      <Card className="forgot-card">
        <Card.Body>
          {step === 1 ? (
            <>
              <div className="forgot-header">
                <h1 className="forgot-title">🔑 Reset Password</h1>
                <p className="forgot-subtitle">Enter your email to get reset code! 😊</p>
              </div>

              <Form className="forgot-form">
                <Form.Group className="mb-4">
                  <Form.Label>📧 Your Email Address</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="fun-input"
                  />
                </Form.Group>
                
                <Button onClick={handleSendCode} className="fun-btn reset-btn" disabled={loading}>
                  {loading ? "Sending..." : "📨 Send Reset Code"}
                </Button>
              </Form>
            </>
          ) : (
            <>
              <div className="forgot-header">
                <h1 className="forgot-title">🔐 Enter Reset Code</h1>
                <p className="forgot-subtitle">Check your email for the reset code! 📧</p>
              </div>

              <Form className="forgot-form">
                <Form.Group className="mb-3">
                  <Form.Label>🔢 Reset Code</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="fun-input"
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>🔒 New Password</Form.Label>
                  <div style={{ position: "relative" }}>
                    <Form.Control
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="fun-input"
                      style={{ paddingRight: "45px" }}
                    />
                    <span 
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      style={{ position: "absolute", right: "15px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#6dd5ed", display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}
                    >
                      {showNewPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                    </span>
                  </div>
                </Form.Group>
                
                <Form.Group className="mb-4">
                  <Form.Label>🔐 Confirm Password</Form.Label>
                  <div style={{ position: "relative" }}>
                    <Form.Control
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="fun-input"
                      style={{ paddingRight: "45px" }}
                    />
                    <span 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ position: "absolute", right: "15px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#6dd5ed", display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}
                    >
                      {showConfirmPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                    </span>
                  </div>
                </Form.Group>
                
                <Button onClick={handleResetPassword} className="fun-btn reset-btn">
                  🔄 Reset Password
                </Button>
              </Form>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ForgotPassword;