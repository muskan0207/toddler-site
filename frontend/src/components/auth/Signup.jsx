import React, { useState } from "react";
import { Card, Form, Button, Container, InputGroup } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useSignUp } from "@clerk/clerk-react";
import "./Signup.css";

const Signup = () => {
  const { isLoaded, signUp, setActive } = useSignUp();
  const navigate = useNavigate();
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [hasCancelled, setHasCancelled] = useState(false);

  // Auto-recover pending verification state if user refreshes or comes back
  React.useEffect(() => {
    if (!hasCancelled && isLoaded && signUp?.status === "missing_requirements" && signUp?.unverifiedFields?.includes("email_address")) {
      setPendingVerification(true);
    }
  }, [isLoaded, signUp, hasCancelled]);

  const handleSignup = async () => {
    if (!isLoaded) return;

    if (!signupData.name || !signupData.email || !signupData.password || !signupData.confirmPassword) {
      alert("Please fill all fields! 😊");
      return;
    }
    
    if (signupData.password !== signupData.confirmPassword) {
      alert("Passwords don't match! 🤔");
      return;
    }
    
    if (signupData.password.length < 6) {
      alert("Password should be at least 6 characters! 🔒");
      return;
    }
    
    setLoading(true);
    try {
      await signUp.create({
        emailAddress: signupData.email,
        password: signupData.password,
        firstName: signupData.name,
      });

      // Send the user an email with the verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (error) {
      const msg = error.errors?.[0]?.longMessage || error.message || "Signup failed! Please try again.";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async () => {
    if (!isLoaded) return;

    setLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        navigate("/");
      } else {
        console.error(JSON.stringify(completeSignUp, null, 2));
      }
    } catch (error) {
      const msg = error.errors?.[0]?.longMessage || error.message || "Verification failed! Please try again.";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = () => {
    signUp.authenticateWithRedirect({
      strategy: "oauth_google",
      redirectUrl: "/sso-callback",
      redirectUrlComplete: "/"
    });
  };

  return (
    <Container className="signup-container">
      <Card className="signup-card">
        <Card.Body>
          <div className="signup-header">
            <h1 className="signup-title">🎈 Join the Fun! 🎈</h1>
            <p className="signup-subtitle">
              {pendingVerification ? "Check your email for the magic code! ✨" : "Create your magical account! ✨"}
            </p>
          </div>

          {!pendingVerification && (
            <Form className="signup-form">
              <Form.Group className="mb-3">
                <Form.Label>👤 Your Name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="What should we call you?"
                  value={signupData.name}
                  onChange={(e) => setSignupData({...signupData, name: e.target.value})}
                  className="fun-input"
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>📧 Email Address</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="your.email@example.com"
                  value={signupData.email}
                  onChange={(e) => setSignupData({...signupData, email: e.target.value})}
                  className="fun-input"
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>🔒 Create Password</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Make it strong and fun! (e.g., CoolCat123!)"
                    value={signupData.password}
                    onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                    className="fun-input"
                  />
                  <Button variant="outline-secondary" onClick={() => setShowPassword(!showPassword)} style={{borderRadius: '0 15px 15px 0', border: '2px solid #a8ff78'}}>
                    {showPassword ? "🙈" : "👁️"}
                  </Button>
                </InputGroup>
                <Form.Text className="text-muted">Password must be at least 8 characters.</Form.Text>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>🔐 Confirm Password</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Type it again to be sure!"
                    value={signupData.confirmPassword}
                    onChange={(e) => setSignupData({...signupData, confirmPassword: e.target.value})}
                    className="fun-input"
                  />
                </InputGroup>
              </Form.Group>
              
              <Button onClick={handleSignup} className="fun-btn signup-btn" disabled={loading}>
                {loading ? "Creating Account..." : "🚀 Create My Account!"}
              </Button>

              <div className="text-center my-3 text-muted" style={{fontWeight: 'bold'}}>
                OR
              </div>
              
              <Button onClick={handleGoogleSignUp} variant="light" className="fun-btn google-btn w-100 mb-2" style={{border: '2px solid #e1e7ef', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px'}}>
                <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" width="24" height="24" />
                Sign up with Google
              </Button>
            </Form>
          )}

          {pendingVerification && (
            <Form className="signup-form">
              <p className="text-center mb-4" style={{color: '#636e72', fontSize: '1.1rem'}}>
                We sent a 6-digit code to <br/>
                <strong>{signUp?.emailAddress || signupData.email || "your email"}</strong>
              </p>
              <Form.Group className="mb-4">
                <Form.Label>✨ Verification Code</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter the 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="fun-input text-center"
                  style={{fontSize: '1.5rem', letterSpacing: '8px', fontWeight: 'bold'}}
                  maxLength={6}
                />
              </Form.Group>
              <Button onClick={handleVerification} className="fun-btn signup-btn" disabled={loading}>
                {loading ? "Verifying..." : "✨ Verify Magic Code!"}
              </Button>
              <div className="text-center mt-3">
                <Button 
                  variant="link" 
                  onClick={() => {
                    setHasCancelled(true);
                    setPendingVerification(false);
                  }} 
                  style={{color: '#ff6b6b', textDecoration: 'none', fontWeight: 'bold'}}
                >
                  Oops, wrong email? Start over!
                </Button>
              </div>
            </Form>
          )}
          
          <div className="signup-links">
            <p className="login-text">
              Already have an account? 
              <Button 
                variant="link" 
                onClick={() => navigate("/login")}
                className="login-link"
              >
                🎮 Let's Play!
              </Button>
            </p>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Signup;