import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Paper,
  IconButton,
  TextField,
  Typography,
  Box,
  Avatar,
  Fab,
  Zoom,
  Badge
} from '@mui/material';
import {
  Chat,
  Close,
  Send,
  SmartToy,
  Person
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import './ChatBot.css';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm StudyBot. How can I help you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const location = useLocation();

  // Hide chatbot on about and contact pages
  const hideChatbot = location.pathname.includes('/about') || 
                      location.pathname.includes('/contact');

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (inputValue.trim() === '') return;

    const newMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages([...messages, newMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const botResponse = getBotResponse(inputValue);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        text: botResponse,
        sender: 'bot',
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (input) => {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('help')) {
      return "I can help you with: \n• Finding courses \n• Navigation \n• Technical issues \n• Study tips \nWhat would you like to know?";
    } else if (lowerInput.includes('course')) {
      return "You can browse all available courses in the Categories section. Each course is organized by subject and difficulty level.";
    } else if (lowerInput.includes('video')) {
      return "To watch videos, go to Home or Categories. You can also create playlists and save your favorite videos!";
    } else if (lowerInput.includes('thank')) {
      return "You're welcome! Is there anything else I can help you with?";
    } else {
      return "I understand you're asking about '" + input + "'. Could you please be more specific or choose from: Courses, Videos, Account, or Technical Help?";
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (hideChatbot) return null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3 }}
            className="chatbot-container"
          >
            <Paper elevation={10} className="chatbot-window">
              <Box className="chatbot-header">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar className="chatbot-avatar">
                    <SmartToy />
                  </Avatar>
                  <Box sx={{ ml: 2 }}>
                    <Typography variant="h6" className="chatbot-title">
                      StudyBot
                    </Typography>
                    <Typography variant="caption" className="chatbot-status">
                      Always here to help
                    </Typography>
                  </Box>
                </Box>
                <IconButton onClick={() => setIsOpen(false)} className="close-btn">
                  <Close />
                </IconButton>
              </Box>

              <Box className="chatbot-messages">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`message ${message.sender}`}
                  >
                    <Avatar className="message-avatar">
                      {message.sender === 'bot' ? <SmartToy /> : <Person />}
                    </Avatar>
                    <Box className="message-content">
                      <Typography variant="body2" className="message-text">
                        {message.text}
                      </Typography>
                      <Typography variant="caption" className="message-time">
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </Typography>
                    </Box>
                  </motion.div>
                ))}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="typing-indicator"
                  >
                    <span></span>
                    <span></span>
                    <span></span>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </Box>

              <Box className="chatbot-input">
                <TextField
                  fullWidth
                  placeholder="Type your message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  variant="outlined"
                  size="small"
                  className="message-input"
                  InputProps={{
                    endAdornment: (
                      <IconButton 
                        onClick={handleSend} 
                        disabled={!inputValue.trim()}
                        color="primary"
                      >
                        <Send />
                      </IconButton>
                    ),
                  }}
                />
              </Box>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>

      <Zoom in={!isOpen}>
        <Fab
          color="primary"
          className="chatbot-fab"
          onClick={() => setIsOpen(true)}
        >
          <Badge badgeContent={1} color="error">
            <Chat />
          </Badge>
        </Fab>
      </Zoom>
    </>
  );
};

export default ChatBot;