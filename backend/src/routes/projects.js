const express = require('express');
const { body } = require('express-validator');
const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getMyProjects,
  applyToProject
} = require('../controllers/projectController');
const { protect, authorizePortal } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// Validation rules
const projectValidation = [
  body('title.en')
    .trim()
    .notEmpty()
    .withMessage('English title is required'),
  body('description.en')
    .trim()
    .notEmpty()
    .withMessage('English description is required'),
  body('budget')
    .isNumeric()
    .withMessage('Budget must be a number')
    .isFloat({ min: 0 })
    .withMessage('Budget must be positive'),
  body('deadline')
    .notEmpty()
    .withMessage('Deadline is required'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('skills')
    .isArray({ min: 1 })
    .withMessage('At least one skill is required'),
  body('difficulty')
    .isIn(['Easy', 'Medium', 'Hard'])
    .withMessage('Difficulty must be Easy, Medium, or Hard')
];

const applicationValidation = [
  body('message')
    .optional()
    .trim(),
  body('proposedBudget')
    .optional()
    .isNumeric()
    .withMessage('Proposed budget must be a number')
];

// Public routes
router.get('/', getAllProjects);
router.get('/:id', getProjectById);

// Protected routes
router.post('/', protect, authorizePortal('client'), projectValidation, validate, createProject);
router.get('/my/projects', protect, authorizePortal('client'), getMyProjects);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);

// Freelancer routes
router.post('/:id/apply', protect, authorizePortal('freelancer'), applicationValidation, validate, applyToProject);

module.exports = router;
