import Trophy from '../models/Trophy.js';

// Award a trophy/badge
export const awardTrophy = async (req, res) => {
  try {
    const { trophyId, name, description, iconUrl } = req.body;
    const clerkId = req.auth?.userId;
    
    if (!clerkId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!trophyId || !name) {
       return res.status(400).json({ success: false, message: 'trophyId and name are required' });
    }

    // Try to insert cleanly. We handle duplicate via unique index constraint `code 11000`.
    const newTrophy = new Trophy({
      clerkId,
      trophyId,
      name,
      description,
      iconUrl
    });

    await newTrophy.save();

    res.status(201).json({
      success: true,
      data: newTrophy,
      message: 'Trophy awarded successfully!'
    });
  } catch (error) {
    // 11000 is Mongo's duplicate key error
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: 'Trophy already unlocked',
        alreadyEarned: true
      });
    }
    console.error('Award trophy error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to award trophy'
    });
  }
};

// Retrieve all trophies for a user
export const getUserTrophies = async (req, res) => {
  try {
    const clerkId = req.auth?.userId;
    if (!clerkId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const trophies = await Trophy.find({ clerkId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: trophies
    });

  } catch (error) {
    console.error('Get trophies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve trophies'
    });
  }
};
