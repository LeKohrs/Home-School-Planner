import express from 'express';
import { body } from 'express-validator';
import { getLessons, getLesson, createLesson, updateLesson, deleteLesson } from '../controllers/lessons.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const lessonValidation = [
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive number'),
  body('student').isMongoId().withMessage('Valid student ID is required')
];

// Routes
router.get('/', auth, getLessons);
router.get('/:id', auth, getLesson);
router.post('/', [auth, ...lessonValidation], createLesson);
router.put('/:id', [auth, ...lessonValidation], updateLesson);
router.delete('/:id', auth, deleteLesson);

export default router;