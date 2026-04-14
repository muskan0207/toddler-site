import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;

router.get("/videos", async (req, res) => {
  try {
    if (!YOUTUBE_API_KEY || !CHANNEL_ID) {
      return res.status(500).json({ 
        success: false, 
        error: "YouTube API configuration missing" 
      });
    }

    const response = await axios.get(
      `https://www.googleapis.com/youtube/v3/search`, {
        params: {
          key: YOUTUBE_API_KEY,
          channelId: CHANNEL_ID,
          part: "snippet",
          order: "date",
          maxResults: 20,
        }
      }
    );
    res.json(response.data);
  } catch (error) {
    console.error('YouTube API error:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch videos" 
    });
  }
});

export default router;
