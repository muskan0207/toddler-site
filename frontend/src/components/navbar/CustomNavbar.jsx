import React, { useState } from "react";
import { Navbar, Nav, Form, Button, InputGroup, ListGroup } from "react-bootstrap";
import { FaUser, FaUserShield } from "react-icons/fa";
import { Link } from "react-router-dom"; // Import Link from React Router
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import "./CustomNavbar.css"; 
import logo from '../../assets/pictures/logo/logo.jpg';

import { musicList as mediaData } from "../../data/musicData";

function CustomNavbar() {
  const [searchText, setSearchText] = useState("");
  const [filteredResults, setFilteredResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  const handleSearchChange = (event) => {
    const text = event.target.value;
    setSearchText(text);
    setShowResults(text.trim() !== "");

    const results = text.trim()
      ? mediaData.filter((item) => item.title.toLowerCase().includes(text.toLowerCase()))
      : [];
    setFilteredResults(results);
  };

  return (
    <Navbar bg="danger" variant="dark" expand="lg" className="custom-navbar">
     <Navbar.Brand as={Link} to="/">
  <img src={logo} alt="logo" className="navbar-logo" />
</Navbar.Brand>
      <Navbar.Toggle aria-controls="basic-navbar-nav" />
      <Navbar.Collapse id="basic-navbar-nav" className="justify-content-between">
        
        {/* Search Bar */}
        <Form className="search-bar mx-auto position-relative">
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Hello Toddlers...."
              aria-label="Search"
              className="form-control-lg rounded-pill"
              value={searchText}
              onChange={handleSearchChange}
            />

          </InputGroup>

          {/* Display Search Results */}
          {showResults && filteredResults.length > 0 && (
            <ListGroup className="search-results">
              {filteredResults.map((item) => (
                <Link 
                  key={item.title} 
                  to={`/media/${encodeURIComponent(item.title)}`} 
                  className="list-group-item list-group-item-action"
                >
                  <img src={item.poster} alt={item.title} className="search-poster" />
                  {item.title} <small className="text-muted">({item.category})</small>
                </Link>
              ))}
            </ListGroup>
          )}
        </Form>

        {/* Navbar Icons */}
        <Nav className="profile-icons align-items-center gap-3 pe-3">
          <SignedIn>
            <Nav.Link as={Link} to="/parentcontrol" className="nav-item shield-icon">
              <FaUserShield className="icon" size={24} color="#FFF" />
            </Nav.Link>
            <UserButton 
              appearance={{
                elements: {
                  userButtonAvatarBox: { width: '42px', height: '42px', border: '3px solid #FFD700' }
                }
              }}
            />
          </SignedIn>
          <SignedOut>
            <Button as={Link} to="/login" variant="warning" className="rounded-pill px-4 fw-bold shadow-sm" style={{ border: '2px solid #FFF', color: '#B22222', backgroundColor: '#FFD700' }}>
              Play / Login!
            </Button>
          </SignedOut>
        </Nav>
      </Navbar.Collapse>
    </Navbar>
  );
}

export default CustomNavbar;
