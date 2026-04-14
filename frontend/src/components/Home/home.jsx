import React from 'react';
import Navbar from "../navbar/CustomNavbar";
import Menu from '../menu/Menu';
import Cartoon from '../cartoon/Cartoon';
import GameHub from '../gamehub/GameHub';
import 'bootstrap/dist/css/bootstrap.min.css';


function App() {
  return (
    <div className="App">
     
      <Navbar />
      <Menu />
      <Cartoon />
      <GameHub />
    </div>
  );
}

export default App;
 