import React, { useState } from "react";
import { Card, Form, Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useSignIn } from "@clerk/clerk-react";
import "./Login.css";

const Login = () => {
  const { isLoaded, signIn, setActive } = useSignIn();
  const navigate = useNavigate();
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!isLoaded) return;

    if (!loginData.email || !loginData.password) {
      alert("Please fill all fields! 😊");
      return;
    }

    setLoading(true);
    try {
      const result = await signIn.create({
        identifier: loginData.email,
        password: loginData.password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        navigate("/");
      } else {
        console.error(result);
      }
    } catch (error) {
      const msg = error.errors?.[0]?.longMessage || error.message || "Login failed! Please try again.";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn.authenticateWithRedirect({
      strategy: "oauth_google",
      redirectUrl: "/sso-callback",
      redirectUrlComplete: "/"
    });
  };

  return (
    <Container className="login-container">
      <Card className="login-card">
        <Card.Body>
          <div className="login-header">
            <h1 className="login-title">🌟 Welcome Back! 🌟</h1>
            <p className="login-subtitle">Let's continue the fun! 🎮</p>
          </div>

          <Form className="login-form">
            <Form.Group className="mb-3">
              <Form.Label>📧 Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={loginData.email}
                onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                className="fun-input"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>🔒 Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                className="fun-input"
              />
            </Form.Group>
            <Button onClick={handleLogin} className="fun-btn login-btn" disabled={loading}>
              {loading ? "Logging in..." : "🚀 Let's Go!"}
            </Button>
            
            <div className="text-center my-3 text-muted" style={{fontWeight: 'bold'}}>
              OR
            </div>
            
            <Button onClick={handleGoogleSignIn} variant="light" className="fun-btn google-btn w-100 mb-3" style={{border: '2px solid #e1e7ef', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px'}}>
              <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" width="24" height="24" />
              Sign in with Google
            </Button>
          </Form>
          
          <div className="login-links">
            <Button 
              variant="link" 
              onClick={() => navigate("/forgot-password")}
              className="forgot-link"
            >
              😅 Forgot Password?
            </Button>
            <p className="signup-text">
              New here? 
              <Button 
                variant="link" 
                onClick={() => navigate("/signup")}
                className="signup-link"
              >
                🎈 Join the Fun!
              </Button>
            </p>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Login;