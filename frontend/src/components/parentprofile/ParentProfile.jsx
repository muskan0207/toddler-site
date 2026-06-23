import React, { useState, useEffect } from "react";
import { Card, Form, Button, ProgressBar, Alert, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useUser, useClerk, useAuth } from "@clerk/clerk-react";
import { userAPI } from "../../services/api";
import "./ParentProfile.css";
import boyavatar from "../../assets/avatars/boyavatar.jpg";
import girlavatar from "../../assets/avatars/girlavatar.jpg";
import pandaMascot from "../../assets/avatars/panda.jpg";

function ParentProfile() {
  const navigate = useNavigate();
  const { user, isLoaded: userLoaded } = useUser();
  const { signOut } = useClerk();
  const { getToken } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    avatar: boyavatar,
  });
  const [progress, setProgress] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync state with Clerk user info when loaded
  useEffect(() => {
    if (userLoaded && user) {
      setProfile({
        name: user.fullName || "",
        email: user.primaryEmailAddress?.emailAddress || "",
        avatar: user.imageUrl || boyavatar,
      });
      calculateProgress(user.fullName, user.primaryEmailAddress?.emailAddress);
    }
  }, [userLoaded, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedProfile = { ...profile, [name]: value };
    setProfile(updatedProfile);
    calculateProgress(updatedProfile.name, updatedProfile.email);
  };

  const handleAvatarChange = (avatar) => {
    setProfile({ ...profile, avatar });
  };

  const calculateProgress = (name, email) => {
    let completed = 0;
    if (name) completed += 50;
    if (email) completed += 50;
    setProgress(completed);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // For now we just show a success alert as Clerk handles the profile data
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  const handleSignOut = () => {
    signOut();
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const token = await getToken();
      await userAPI.deleteAccount(token);
      
      // Clerk account deletion handled by backend, now just sign out and redirect
      await signOut();
      navigate('/signup');
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete account. Please try again later.");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (!userLoaded) return null;

  return (
    <div className="profile-container">
      <Card className="profile-card">
        <Card.Body>
          <h2 className="text-center profile-title">Parent Profile</h2>
          
          <div className="avatar-selection">
            <img src={profile.avatar} alt="Avatar" className="selected-avatar" />
            <p className="text-muted text-center small">Your Google Profile Photo</p>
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
                readOnly // Managed by Google/Clerk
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
                readOnly // Managed by Google/Clerk
              />
            </Form.Group>
            
            <div className="alert alert-info py-2 small">
              Profile details are managed via your Google/Clerk account.
            </div>

            <ProgressBar now={progress} label={`${progress}% Complete`} className="progress-bar" />
            
            <Button variant="primary" type="submit" className="mt-3 w-100" disabled>
              Update Profile (Coming Soon)
            </Button>
          </Form>
          
          {/* Quiz Progress Section */}
          <div className="quiz-progress-section mt-4">
            <h5 className="progress-title">📊 Daily Quiz Progress</h5>
            <div className="progress-lines">
              {[1,2,3,4,5].map(day => {
                const completed = Math.floor(Math.random() * 60) + 40; // Demo data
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
          
          <div className="profile-actions mt-4 gap-2 d-flex flex-column">
             <Button variant="outline-danger" onClick={() => setShowDeleteModal(true)} className="w-100 delete-btn">
               ⚠️ Delete Account
            </Button>
            
            <Button variant="danger" onClick={handleSignOut} className="w-100 signout-btn">
              🚪 Sign Out
            </Button>
          </div>
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">Permanently Delete Account?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>This action is <strong>irreversible</strong>. You will lose all your:</p>
          <ul>
            <li>Game Progress</li>
            <li>Earned Trophies</li>
            <li>Profile Settings</li>
          </ul>
          <p>Are you sure you want to proceed?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteAccount} disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Yes, Delete Everything"}
          </Button>
        </Modal.Footer>
      </Modal>

      <img src={pandaMascot} alt="Panda Mascot" className="panda-mascot" />
    </div>
  );
}

export default ParentProfile;