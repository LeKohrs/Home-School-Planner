import express from 'express';
import { body } from 'express-validator';
import { addChild, updateChild, deleteChild } from '../controllers/children.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const childValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Invalid email'),
  body('grade').isInt({ min: 1, max: 12 }).withMessage('Grade must be between 1 and 12'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Add child account
router.post(
  '/children',
  auth,
  [
    ...childValidation,
    body('password').notEmpty().withMessage('Password is required')
  ],
  addChild
);

// Update child account
router.put(
  '/children/:id',
  auth,
  childValidation,
  updateChild
);

// Delete child account
router.delete('/children/:id', auth, deleteChild);

export default router;