import Content from '../models/Content.js';

export const searchContent = async (req, res) => {
  try {
    const { 
      q, 
      category, 
      difficulty, 
      ageGroup, 
      tags, 
      page = 1, 
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    // Text search
    if (q && typeof q === 'string') {
      filter.$text = { $search: q };
    }

    // Category filter
    if (category && typeof category === 'string') {
      filter.category = category;
    }

    // Difficulty filter
    if (difficulty && typeof difficulty === 'string') {
      filter.difficulty = difficulty;
    }

    // Age group filter
    if (ageGroup && typeof ageGroup === 'string') {
      filter.ageGroup = ageGroup;
    }

    // Tags filter
    if (tags && typeof tags === 'string') {
      filter.tags = { $in: tags.split(',') };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute search
    const [content, total] = await Promise.all([
      Content.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-__v'),
      Content.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: content,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: 'Search failed'
    });
  }
};

export const getFilters = async (req, res) => {
  try {
    const [categories, difficulties, ageGroups, tags] = await Promise.all([
      Content.distinct('category', { isActive: true }),
      Content.distinct('difficulty', { isActive: true }),
      Content.distinct('ageGroup', { isActive: true }),
      Content.distinct('tags', { isActive: true })
    ]);

    res.json({
      success: true,
      filters: {
        categories,
        difficulties,
        ageGroups,
        tags: tags.filter(tag => tag && tag.length > 0)
      }
    });

  } catch (error) {
    console.error('Get filters error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get filters'
    });
  }
};