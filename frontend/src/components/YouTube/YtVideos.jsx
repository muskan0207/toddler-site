import React from "react";
import "./youTube.css";

const videoData = [
  {
    id: "hOHrqPI9bVk",
    title: "Learn Numbers, Colors, Counting and Shapes with Ms. Rachel",
  }, // Source: Ms. Rachel - Toddler Learning Videos
  {
    id: "h67AgK4EHq4",
    title: "Toddler Learning with Ms. Rachel - Nursery Rhymes & Kids Songs",
  }, // Source: Ms. Rachel - Toddler Learning Videos
  {
    id: "wKpQhxb5WVU",
    title: "Toddler Educational Videos for 3 Year Olds, Pre-School and Nursery",
  }, // Source: Belluna Kids
  {
    id: "jYCkh4cwDgA",
    title: "Learning Videos for Toddlers, 3 year old and 4 year olds",
  }, // Source: Boey Bear - Toddler Learning Videos
  {
    id: "JeDj6LzWl3o",
    title: "Toddler Learning Emotions, Learn Colors, First Words, ABCs",
  }, // Source: Toddler Learning Videos For Kids - Lucas & Friends
  {
    id: "agkytrNepvQ",
    title: "One Hour of the Best Toy Learning Videos for Toddlers!",
  }, // Source: Genevieve's Playhouse - Learning Videos for Kids
  {
    id: "2V1CHM_8_AY",title: "Half Hour of the Best Toddler Learning Toy Videos for Kids" }, // Source: Genevieve's Playhouse - Learning Videos for Kids
  { id: "XqZsoesa55w", title: "Johny Johny Yes Papa" }, // Source: Super Simple Songs - Kids Songs
  { id: "0TgLtF3PMOc", title: "Old MacDonald Had a Farm" }, // Source: Super Simple Songs - Kids Songs
  { id: "n1m4h79JZso", title: "Colors Song for Kids" }, // Source: Super Simple Songs - Kids Songs
  { id: "XqZsoesa55w", title: "Johny Johny Yes Papa" }, // Source: Super Simple Songs - Kids Songs
  { id: "0TgLtF3PMOc", title: "Old MacDonald Had a Farm" }, // Source: Super Simple Songs - Kids Songs
  { id: "n1m4h79JZso", title: "Colors Song for Kids" }, // Source: Super Simple Songs - Kids Songs

  
    { id: "yCjJyiqpAuU", title: "Twinkle, Twinkle, Little Star" }, // Source: Super Simple Songs - Kids Songs
    { id: "CRHvTTOR8Ns", title: "Baa, Baa, Black Sheep" }, // Source: Super Simple Songs - Kids Songs
    { id: "_6HzoUcx3eo", title: "Old MacDonald Had a Farm" }, // Source: Super Simple Songs - Kids Songs
    { id: "tyaEQEmt5ls", title: "Mary Had a Little Lamb" }, // Source: Super Simple Songs - Kids Songs
    { id: "GzrjwOQpAl0", title: "The Wheels on the Bus" }, // Source: Super Simple Songs - Kids Songs
    { id: "nrv495corBc", title: "Humpty Dumpty" }, // Source: Super Simple Songs - Kids Songs
    { id: "kcASPx3-HuI", title: "Jack and Jill" }, // Source: Super Simple Songs - Kids Songs

  


    { id: "rafox-9P3r8", title: "Row, Row, Row Your Boat" }, // Source: Super Simple Songs - Kids Songs
    { id: "w_lCi8U49mY", title: "Itsy Bitsy Spider" }, // Source: Super Simple Songs - Kids Songs
   
    { id: "AwHvyqNDUvE", title: "Yankee Doodle" }, // Source: Super Simple Songs - Kids Songs


  
  
];

function YtVideos() {
  return (
    <div className="video-container">
      <h2 className="video-title">🎵 Fun Videos 🎵</h2>
      <div className="video-grid">
        {videoData.map((video, index) => (
          <div key={index} className="video-card">
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1`}
              title={video.title}
              allowFullScreen
            ></iframe>
            <p>{video.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default YtVideos;
