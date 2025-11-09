import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  IconButton,
  Alert,
  Snackbar,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Send,
  Email,
  Phone,
  LocationOn,
  AccessTime,
  ExpandMore,
  Facebook,
  Twitter,
  LinkedIn,
  Instagram,
  YouTube,
  GitHub,
  CheckCircle,
  Support,
  BugReport,
  Feedback,
  QuestionAnswer,
  School,
  BusinessCenter,
  WhatsApp,
  Telegram,
  ContentCopy
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: '',
    message: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const contactInfo = {
    email: 'support@studybuzz.com',
    phone: '+1 (555) 123-4567',
    whatsapp: '+1 (555) 123-4567',
    address: '123 Education Street, Learning City, LC 12345',
    hours: 'Monday - Friday: 9:00 AM - 6:00 PM',
    response: 'We typically respond within 24 hours'
  };

  const socialLinks = [
    { icon: <Facebook />, name: 'Facebook', url: 'https://facebook.com/studybuzz' },
    { icon: <Twitter />, name: 'Twitter', url: 'https://twitter.com/studybuzz' },
    { icon: <LinkedIn />, name: 'LinkedIn', url: 'https://linkedin.com/company/studybuzz' },
    { icon: <Instagram />, name: 'Instagram', url: 'https://instagram.com/studybuzz' },
    { icon: <YouTube />, name: 'YouTube', url: 'https://youtube.com/studybuzz' },
    { icon: <GitHub />, name: 'GitHub', url: 'https://github.com/studybuzz' }
  ];

  const faqs = [
    {
      question: 'How do I reset my password?',
      answer: 'Click on "Forgot Password" on the login page and follow the instructions sent to your email.'
    },
    {
      question: 'How can I upgrade to Premium?',
      answer: 'Navigate to your account settings and click on "Upgrade to Premium" to see available plans.'
    },
    {
      question: 'Can I download videos for offline viewing?',
      answer: 'Premium members can download videos for offline viewing through our mobile app.'
    },
    {
      question: 'How do I report inappropriate content?',
      answer: 'Use the report button on any video or contact our support team with details.'
    },
    {
      question: 'Is there a student discount available?',
      answer: 'Yes! Students with valid .edu email addresses get 20% off on Premium subscriptions.'
    }
  ];

  const categories = [
    { value: 'general', label: 'General Inquiry', icon: <QuestionAnswer /> },
    { value: 'technical', label: 'Technical Support', icon: <Support /> },
    { value: 'bug', label: 'Report a Bug', icon: <BugReport /> },
    { value: 'feedback', label: 'Feedback', icon: <Feedback /> },
    { value: 'business', label: 'Business Inquiry', icon: <BusinessCenter /> },
    { value: 'academic', label: 'Academic Partnership', icon: <School /> }
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      await axios.post('/api/contact', formData);
      setShowSuccess(true);
      toast.success('Message sent successfully! We\'ll get back to you soon.');
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        category: '',
        message: '',
        phone: ''
      });
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <Container maxWidth="lg" className="contact-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Box className="contact-header">
          <Typography variant="h3" className="page-title">
            Get in Touch
          </Typography>
          <Typography variant="h6" color="textSecondary">
            We're here to help and answer any questions you might have
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Contact Form */}
          <Grid item xs={12} md={8}>
            <Paper className="contact-form-paper" style={{padding: '2rem'}}>
              <Typography variant="h5" gutterBottom>
                Send us a Message
              </Typography>
              
              <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Your Name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      error={!!errors.name}
                      helperText={errors.name}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      error={!!errors.email}
                      helperText={errors.email}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={!!errors.category}>
                      <InputLabel>Category</InputLabel>
                      <Select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        label="Category"
                        required
                      >
                        {categories.map(cat => (
                          <MenuItem key={cat.value} value={cat.value}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {cat.icon}
                              {cat.label}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone (Optional)"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      error={!!errors.subject}
                      helperText={errors.subject}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Message"
                      name="message"
                      multiline
                      rows={6}
                      value={formData.message}
                      onChange={handleChange}
                      error={!!errors.message}
                      helperText={errors.message || `${formData.message.length}/500 characters`}
                      inputProps={{ maxLength: 500 }}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      startIcon={<Send />}
                      disabled={loading}
                      fullWidth
                    >
                      {loading ? 'Sending...' : 'Send Message'}
                    </Button>
                    {loading && <LinearProgress sx={{ mt: 1 }} />}
                  </Grid>
                </Grid>
              </form>
            </Paper>
          </Grid>

          {/* Contact Information */}
          <Grid item xs={12} md={4}>
            <Card className="contact-info-card">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <Email color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Email"
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {contactInfo.email}
                          <IconButton size="small" onClick={() => copyToClipboard(contactInfo.email)}>
                            <ContentCopy fontSize="small" />
                          </IconButton>
                        </Box>
                      }
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Phone color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Phone"
                      secondary={contactInfo.phone}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <WhatsApp color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="WhatsApp"
                      secondary={contactInfo.whatsapp}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <LocationOn color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Address"
                      secondary={contactInfo.address}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <AccessTime color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Business Hours"
                      secondary={contactInfo.hours}
                    />
                  </ListItem>
                </List>
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="subtitle2" gutterBottom>
                  Follow Us
                </Typography>
                <Box className="social-links">
                  {socialLinks.map((social) => (
                    <IconButton
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      className="social-icon"
                    >
                      {social.icon}
                    </IconButton>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <Card className="quick-links-card" sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Support
                </Typography>
                
                <Box className="quick-links">
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Support />}
                    href="/help"
                    sx={{ mb: 1 }}
                  >
                    Help Center
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<QuestionAnswer />}
                    href="/community"
                    sx={{ mb: 1 }}
                  >
                    Community Forum
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Telegram />}
                    href="https://t.me/studybuzz"
                    target="_blank"
                  >
                    Join Telegram
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* FAQs */}
        <Box className="faq-section" sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            Frequently Asked Questions
          </Typography>
          
          {faqs.map((faq, index) => (
            <Accordion key={index} className="faq-accordion">
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography>{faq.question}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography color="textSecondary">
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>

        {/* Success Snackbar */}
        <Snackbar
          open={showSuccess}
          autoHideDuration={6000}
          onClose={() => setShowSuccess(false)}
        >
          <Alert
            onClose={() => setShowSuccess(false)}
            severity="success"
            icon={<CheckCircle />}
          >
            Message sent successfully! We'll respond within 24 hours.
          </Alert>
        </Snackbar>
      </motion.div>
    </Container>
  );
};

export default ContactUs;