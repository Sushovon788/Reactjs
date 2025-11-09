const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const { protect } = require('../middleware/auth');

// DEBUG: Check which functions are undefined
console.log('Quiz Controller Functions:');
console.log('getQuizzes:', typeof quizController.getQuizzes);
console.log('getQuiz:', typeof quizController.getQuiz);
console.log('createQuiz:', typeof quizController.createQuiz);
console.log('submitQuiz:', typeof quizController.submitQuiz);
console.log('getMyAttempts:', typeof quizController.getMyAttempts);
console.log('getAttemptDetails:', typeof quizController.getAttemptDetails);
console.log('deleteQuiz:', typeof quizController.deleteQuiz);

const {
  getQuizzes,
  getQuiz,
  createQuiz,
  submitQuiz,
  getMyAttempts,
  getAttemptDetails,
  deleteQuiz
} = quizController;

router.get('/', getQuizzes);
router.get('/attempts', protect, getMyAttempts);
router.get('/attempts/:id', protect, getAttemptDetails);
router.get('/:id', getQuiz);
router.post('/', protect, createQuiz);
router.post('/:id/submit', protect, submitQuiz);
router.delete('/:id', protect, deleteQuiz);

module.exports = router;