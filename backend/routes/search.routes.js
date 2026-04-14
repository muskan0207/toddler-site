import express from 'express';
import { searchContent, getFilters } from '../controller/searchController.js';
import { query } from 'express-validator';
import { handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

// Validation for search
const validateSearch = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isIn(['games', 'videos', 'articles', 'quizzes', 'activities']),
  query('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  query('ageGroup').optional().isIn(['3-5', '6-8', '9-12', '13+']),
  query('sortBy').optional().isIn(['createdAt', 'title', 'category']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
];

router.get('/search', validateSearch, handleValidationErrors, searchContent);
router.get('/filters', getFilters);

export default router;