import React from "react";
import Navbar from "../navbar/CustomNavbar";
import Menu from "../menu/Menu";
import YtVideos from "./YtVideos";
import "bootstrap/dist/css/bootstrap.min.css";

function YouTube() {
  return (
    <div className="video">
      <Navbar />
      <Menu />
      <YtVideos />
    </div>
  );
}

export default YouTube;
