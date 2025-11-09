import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  LinearProgress,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Timer,
  CheckCircle,
  Cancel,
  NavigateNext,
  NavigateBefore
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import './Quiz.css';

const QuizPlayer = ({ quizId, onComplete }) => {
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && quiz?.timeLimit) {
      handleSubmit();
    }
  }, [timeRemaining]);

  const fetchQuiz = async () => {
    try {
      const response = await api.get(`/quiz/${quizId}`);
      setQuiz(response.data.data);
      setTimeRemaining(response.data.data.timeLimit || 0);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching quiz:', error);
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex
    });
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await api.post(`/quiz/${quizId}/submit`, {
        answers: Object.entries(answers).map(([questionId, optionIndex]) => ({
          questionId,
          selectedOption: optionIndex
        }))
      });

      setScore(response.data.score);
      setShowResults(true);
      
      if (onComplete) {
        onComplete(response.data);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <LinearProgress />;
  if (!quiz) return <Alert severity="error">Quiz not found</Alert>;

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <Paper className="quiz-container">
      <Box className="quiz-header">
        <Typography variant="h5">{quiz.title}</Typography>
        <Box className="quiz-info">
          <Chip
            icon={<Timer />}
            label={formatTime(timeRemaining)}
            color={timeRemaining < 60 ? 'error' : 'primary'}
          />
          <Chip
            label={`${currentQuestion + 1} / ${quiz.questions.length}`}
            color="secondary"
          />
        </Box>
      </Box>

      <LinearProgress variant="determinate" value={progress} className="quiz-progress" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
        >
          <Box className="question-container">
            <Typography variant="h6" className="question-text">
              {question.question}
            </Typography>

            <FormControl component="fieldset" className="options-container">
              <RadioGroup
                value={answers[question._id] || ''}
                onChange={(e) => handleAnswerChange(question._id, parseInt(e.target.value))}
              >
                {question.options.map((option, index) => (
                  <FormControlLabel
                    key={index}
                    value={index}
                    control={<Radio />}
                    label={option.text}
                    className="option-item"
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </Box>
        </motion.div>
      </AnimatePresence>

      <Box className="quiz-navigation">
        <Button
          startIcon={<NavigateBefore />}
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>

        {currentQuestion === quiz.questions.length - 1 ? (
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            endIcon={<NavigateNext />}
            variant="contained"
            onClick={handleNext}
          >
            Next
          </Button>
        )}
      </Box>

      {/* Results Dialog */}
      <Dialog open={showResults} maxWidth="sm" fullWidth>
        <DialogTitle>Quiz Results</DialogTitle>
        <DialogContent>
          <Box className="results-container">
            <Typography variant="h3" className="score">
              {score}%
            </Typography>
            <Typography variant="body1">
              {score >= quiz.passingScore ? (
                <Box className="pass-message">
                  <CheckCircle color="success" />
                  Congratulations! You passed the quiz.
                </Box>
              ) : (
                <Box className="fail-message">
                  <Cancel color="error" />
                  You need {quiz.passingScore}% to pass. Try again!
                </Box>
              )}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => window.location.reload()}>
            Retake Quiz
          </Button>
          <Button variant="contained" onClick={() => setShowResults(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default QuizPlayer;