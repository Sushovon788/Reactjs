const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const asyncHandler = require('express-async-handler');

// @desc    Get all quizzes
// @route   GET /api/quiz
// @access  Public
exports.getQuizzes = asyncHandler(async (req, res) => {
  try {
    const { subject, semester, difficulty } = req.query;
    
    let query = { isActive: true };
    
    if (subject) query.subject = subject;
    if (semester) query.semester = semester;
    if (difficulty) query.difficulty = difficulty;
    
    const quizzes = await Quiz.find(query)
      .select('-questions.correctAnswer -questions.explanation')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get single quiz
// @route   GET /api/quiz/:id
// @access  Public
exports.getQuiz = asyncHandler(async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .select('-questions.correctAnswer -questions.explanation')
      .populate('createdBy', 'name');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Create quiz
// @route   POST /api/quiz
// @access  Private (Admin/Teacher)
exports.createQuiz = asyncHandler(async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    
    const quiz = await Quiz.create(req.body);
    
    res.status(201).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Submit quiz attempt
// @route   POST /api/quiz/:id/submit
// @access  Private
exports.submitQuiz = asyncHandler(async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    const { answers, timeSpent } = req.body;
    
    // Calculate score
    let correctAnswers = 0;
    let score = 0;
    
    const processedAnswers = answers.map((answer, index) => {
      const question = quiz.questions[index];
      const isCorrect = question.correctAnswer === answer.selectedAnswer;
      
      if (isCorrect) {
        correctAnswers++;
        score += question.points || 1;
      }
      
      return {
        question: question._id,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        timeSpent: answer.timeSpent || 0
      };
    });
    
    const percentage = (score / quiz.totalMarks) * 100;
    const passed = percentage >= quiz.passingScore;
    
    const quizAttempt = await QuizAttempt.create({
      user: req.user._id,
      quiz: quiz._id,
      answers: processedAnswers,
      score,
      totalQuestions: quiz.questions.length,
      correctAnswers,
      percentage,
      passed,
      timeSpent,
      completedAt: new Date()
    });
    
    await quizAttempt.populate('quiz', 'title subject');
    
    res.status(201).json({
      success: true,
      data: quizAttempt
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get user's quiz attempts
// @route   GET /api/quiz/attempts
// @access  Private
exports.getMyAttempts = asyncHandler(async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user._id })
      .populate('quiz', 'title subject semester')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: attempts.length,
      data: attempts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get specific quiz attempt details
// @route   GET /api/quiz/attempts/:id
// @access  Private
exports.getAttemptDetails = asyncHandler(async (req, res) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.id)
      .populate('quiz')
      .populate('user', 'name email');
    
    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Attempt not found'
      });
    }
    
    // Check if user owns this attempt
    if (attempt.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    res.status(200).json({
      success: true,
      data: attempt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Delete quiz
// @route   DELETE /api/quiz/:id
// @access  Private (Admin/Teacher)
exports.deleteQuiz = asyncHandler(async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    await quiz.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});