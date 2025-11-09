import React, { useState, useEffect } from 'react';
import {
  Container,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  ToggleButton,
  ToggleButtonGroup,
  Collapse,
  Grid,
  Card,
  CardContent,
  Skeleton,
  CardActions,
  Typography,
  Box,
  Button,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  Check,
  Close,
  Star,
  RocketLaunch,
  Diamond,
  TrendingUp,
  School,
  VideoLibrary,
  CloudDownload,
  Block,
  Support,
  Speed,
  Groups,
  Quiz,
  ExpandMore,
  Info,
  LocalOffer,
  Timer,
  Security,
  WorkspacePremium,
  AutoAwesome,
  Bolt,
  ArrowForward,
  ArrowBack,
  CheckCircle,
  Cancel,
  CardGiftcard,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import confetti from 'canvas-confetti';
import axios from 'axios';
import toast from 'react-hot-toast';
import PaymentForm from './PaymentForm';
import './Payment.css';

const plans = [
  {
    id: 'free',
    name: 'Free',
    icon: <School />,
    price: 0,
    currency: 'USD',
    interval: 'forever',
    description: 'Perfect for getting started',
    color: '#9E9E9E',
    popular: false,
    features: [
      { text: 'Access to free courses', available: true, icon: <VideoLibrary /> },
      { text: 'Limited video quality (720p)', available: true, icon: <Speed /> },
      { text: 'Basic quizzes', available: true, icon: <Quiz /> },
      { text: 'Community forum access', available: true, icon: <Groups /> },
      { text: 'No offline downloads', available: false, icon: <CloudDownload /> },
      { text: 'Ads supported', available: false, icon: <Block /> },
      { text: 'Email support', available: false, icon: <Support /> },
      { text: 'Certificates', available: false, icon: <WorkspacePremium /> }
    ],
    limitations: {
      coursesPerMonth: 5,
      storageSpace: '500MB',
      supportResponse: '72 hours'
    }
  },
  {
    id: 'basic',
    name: 'Basic',
    icon: <Star />,
    price: 9.99,
    originalPrice: 14.99,
    currency: 'USD',
    interval: 'month',
    description: 'Great for regular learners',
    color: '#2196F3',
    popular: false,
    savingPercentage: 33,
    features: [
      { text: 'Access to all courses', available: true, icon: <VideoLibrary /> },
      { text: 'HD video quality (1080p)', available: true, icon: <Speed /> },
      { text: 'Advanced quizzes', available: true, icon: <Quiz /> },
      { text: 'Download for offline (5 videos)', available: true, icon: <CloudDownload /> },
      { text: 'No ads', available: true, icon: <Block /> },
      { text: 'Email support', available: true, icon: <Support /> },
      { text: 'Basic certificates', available: true, icon: <WorkspacePremium /> },
      { text: 'Priority support', available: false, icon: <Support /> }
    ],
    limitations: {
      coursesPerMonth: 20,
      storageSpace: '5GB',
      supportResponse: '24 hours'
    }
  },
  {
    id: 'premium',
    name: 'Premium',
    icon: <RocketLaunch />,
    price: 19.99,
    originalPrice: 29.99,
    currency: 'USD',
    interval: 'month',
    description: 'Most popular choice',
    color: '#9C27B0',
    popular: true,
    savingPercentage: 33,
    badge: 'BEST VALUE',
    features: [
      { text: 'Access to all courses', available: true, icon: <VideoLibrary /> },
      { text: '4K video quality', available: true, icon: <Speed /> },
      { text: 'Advanced quizzes & assessments', available: true, icon: <Quiz /> },
      { text: 'Unlimited offline downloads', available: true, icon: <CloudDownload /> },
      { text: 'No ads', available: true, icon: <Block /> },
      { text: 'Priority support (24/7)', available: true, icon: <Support /> },
      { text: 'Professional certificates', available: true, icon: <WorkspacePremium /> },
      { text: 'Exclusive content', available: true, icon: <Star /> },
      { text: '1-on-1 mentorship (2 sessions)', available: true, icon: <Groups /> },
      { text: 'Early access to new courses', available: true, icon: <TrendingUp /> }
    ],
    limitations: {
      coursesPerMonth: 'Unlimited',
      storageSpace: '50GB',
      supportResponse: '2 hours'
    }
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    icon: <Diamond />,
    price: 49.99,
    originalPrice: 79.99,
    currency: 'USD',
    interval: 'month',
    description: 'For teams and organizations',
    color: '#FF6F00',
    popular: false,
    savingPercentage: 37,
    badge: 'TEAMS',
    features: [
      { text: 'Everything in Premium', available: true, icon: <CheckCircle /> },
      { text: 'Team management dashboard', available: true, icon: <Groups /> },
      { text: 'Custom learning paths', available: true, icon: <School /> },
      { text: 'API access', available: true, icon: <Bolt /> },
      { text: 'Dedicated account manager', available: true, icon: <Support /> },
      { text: 'Custom certificates & branding', available: true, icon: <WorkspacePremium /> },
      { text: 'Unlimited 1-on-1 mentorship', available: true, icon: <Groups /> },
      { text: 'Priority content requests', available: true, icon: <AutoAwesome /> },
      { text: 'Analytics & reporting', available: true, icon: <TrendingUp /> },
      { text: 'SSO integration', available: true, icon: <Security /> }
    ],
    limitations: {
      coursesPerMonth: 'Unlimited',
      storageSpace: 'Unlimited',
      supportResponse: 'Instant',
      teamSize: 'Up to 50 users'
    }
  }
];

const faqs = [
  {
    question: 'Can I switch plans anytime?',
    answer: 'Yes! You can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.'
  },
  {
    question: 'Is there a student discount?',
    answer: 'Yes! Students with a valid .edu email address get 20% off on all plans. Verify your student status to apply the discount.'
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards, debit cards, PayPal, and UPI payments. For enterprise plans, we also offer invoice billing.'
  },
  {
    question: 'Can I get a refund?',
    answer: 'We offer a 30-day money-back guarantee. If you\'re not satisfied, contact support for a full refund.'
  },
  {
    question: 'Do you offer family plans?',
    answer: 'Yes! Get 50% off for each additional family member (up to 4 members) on Premium plans.'
  }
];

const PremiumPlans = () => {
  const navigate = useNavigate();
  const user = useSelector(state => state.auth?.user);
  const currentPlan = user?.subscription?.plan || 'free';
 
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [comparePlans, setComparePlans] = useState(false);
  const [showStudentVerification, setShowStudentVerification] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');
  const [isStudentVerified, setIsStudentVerified] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      if (plansLoading) {
        return (
          <Container>
            <Typography variant="h4" align="center" sx={{ mt: 5, mb: 5 }}>
              Loading Subscription Plans...
            </Typography>
            <Grid container spacing={3}>
              {[...Array(4)].map((_, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  {/* You can use the Skeleton component you imported earlier */}
                  <Skeleton variant="rectangular" height={400} />
                </Grid>
              ))}
            </Grid>
          </Container>
        );
      }
      setPlansLoading(true);
      try {
        // ✅ FIX 1: The 'response' variable is now used to set the plans state
        const response = await axios.get('/api/payments/plans');
        if (response.data && response.data.data) {
          // Assuming your API returns an object where keys are plan IDs
          const apiPlans = Object.keys(response.data.data).map(key => ({
            id: key,
            ...response.data.data[key],
          }));
          setPlans(apiPlans);
        } else {
          setPlans(plans);
        }
      } catch (error) {
        toast.error('Could not load subscription plans.');
        console.error('Error fetching plans:', error);
        setPlans(plans); // Use fallback data on error
      } finally {
        setPlansLoading(false);
      }
    };
    
    
    fetchPlans();
  }, []);
  const calculatePrice = (plan) => {
    if (plan.id === 'free') return 0;
    
    let price = plan.price;
    
    // Annual billing discount (20% off)
    if (billingCycle === 'annual') {
      price = price * 12 * 0.8;
    }
    
    // Apply promo code discount
    if (discount > 0) {
      price = price * (1 - discount / 100);
    }
    
    // Student discount (20% off)
    if (isStudentVerified) {
      price = price * 0.8;
    }
    
    return price;
    
  };

  const handlePlanSelect = (plan) => {
    if (plan.id === 'free') {
      toast.info('You are currently on the free plan');
      return;
    }
    
    if (plan.id === currentPlan) {
      toast.info('This is your current plan');
      return;
    }
    
    setSelectedPlan(plan);
    setShowPaymentForm(true);
  };

  const handlePromoCode = async () => {
    if (!promoCode) return;
    
    setLoading(true);
    try {
      const response = await axios.post('/api/promo/validate', { code: promoCode });
      setDiscount(response.data.discount);
      toast.success(`Promo code applied! ${response.data.discount}% off`);
      
      // Celebrate with confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      toast.error('Invalid promo code');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentVerification = async () => {
    if (!studentEmail.endsWith('.edu')) {
      toast.error('Please use a valid .edu email address');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post('/api/student/verify', { email: studentEmail });
      setIsStudentVerified(true);
      toast.success('Student status verified! 20% discount applied');
      setShowStudentVerification(false);
      
      // Celebrate with confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      toast.error('Failed to verify student status');
    } finally {
      setLoading(false);
    }
  };

  const renderPlanCard = (plan) => {
    const isCurrentPlan = currentPlan === plan.id;
    const price = calculatePrice(plan);
    const isDowngrade = plans.findIndex(p => p.id === currentPlan) > plans.findIndex(p => p.id === plan.id);
    
    return (
      <Grid item xs={12} sm={6} md={3} key={plan.id}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -10 }}
          transition={{ duration: 0.3 }}
        >
          <Card 
            className={`plan-card ${plan.popular ? 'popular' : ''} ${isCurrentPlan ? 'current' : ''}`}
            style={{ borderTop: `4px solid ${plan.color}` }}
          >
            {plan.popular && (
              <Box className="popular-badge">
                <AutoAwesome />
                MOST POPULAR
              </Box>
            )}
            
            {plan.badge && (
              <Chip
                label={plan.badge}
                color="primary"
                size="small"
                className="plan-badge"
              />
            )}
            
            <CardContent>
              <Box className="plan-header">
                <Avatar 
                  className="plan-icon"
                  style={{ backgroundColor: plan.color }}
                >
                  {plan.icon}
                </Avatar>
                <Typography variant="h5" className="plan-name">
                  {plan.name}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {plan.description}
                </Typography>
              </Box>
              
              <Box className="plan-pricing">
                {plan.originalPrice && (
                  <Typography variant="body2" className="original-price">
                    ${plan.originalPrice}
                  </Typography>
                )}
                <Box className="price-display">
                  <Typography variant="h3" className="price">
                    ${billingCycle === 'annual' && plan.id !== 'free' 
                      ? (price / 12).toFixed(2) 
                      : price.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {plan.id === 'free' ? '' : `/${billingCycle === 'annual' ? 'month' : plan.interval}`}
                  </Typography>
                </Box>
                
                {billingCycle === 'annual' && plan.id !== 'free' && (
                  <Chip
                    label={`Save $${((plan.price * 12) - price).toFixed(2)}/year`}
                    color="success"
                    size="small"
                    className="savings-chip"
                  />
                )}
                
                {plan.savingPercentage && (
                  <Box className="discount-badge">
                    <LocalOffer />
                    {plan.savingPercentage}% OFF
                  </Box>
                )}
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <List className="features-list">
                {plan.features.slice(0, 5).map((feature, index) => (
                  <ListItem key={index} dense disableGutters>
                    <ListItemIcon className="feature-icon">
                      {feature.available ? (
                        <Check style={{ color: '#4CAF50' }} />
                      ) : (
                        <Close style={{ color: '#F44336' }} />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={feature.text}
                      className={feature.available ? '' : 'unavailable'}
                    />
                  </ListItem>
                ))}
              </List>
              
              {plan.features.length > 5 && (
                <Button
                  size="small"
                  onClick={() => setComparePlans(true)}
                  className="see-all-features"
                >
                  See all features
                </Button>
              )}
            </CardContent>
            
            <CardActions>
              {isCurrentPlan ? (
                <Button
                  fullWidth
                  variant="outlined"
                  disabled
                  startIcon={<CheckCircle />}
                >
                  Current Plan
                </Button>
              ) : isDowngrade ? (
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => handlePlanSelect(plan)}
                  startIcon={<ArrowBack />}
                >
                  Downgrade
                </Button>
              ) : (
                <Button
                  fullWidth
                  variant={plan.popular ? 'contained' : 'outlined'}
                  onClick={() => handlePlanSelect(plan)}
                  startIcon={<ArrowForward />}
                  style={{ 
                    borderColor: plan.color,
                    color: plan.popular ? 'white' : plan.color,
                    backgroundColor: plan.popular ? plan.color : 'transparent'
                  }}
                >
                  {plan.id === 'free' ? 'Select' : 'Upgrade'}
                </Button>
              )}
            </CardActions>
          </Card>
        </motion.div>
      </Grid>
    );
  };

  const renderComparisonTable = () => (
    <Paper className="comparison-table-container">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Features</TableCell>
            {plans.map(plan => (
              <TableCell key={plan.id} align="center">
                <Box className="plan-header-cell">
                  {plan.icon}
                  <Typography variant="h6">{plan.name}</Typography>
                  <Typography variant="body2">
                    ${calculatePrice(plan).toFixed(2)}/{plan.interval}
                  </Typography>
                </Box>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {/* Feature rows */}
          <TableRow>
            <TableCell>Video Quality</TableCell>
            <TableCell align="center">720p</TableCell>
            <TableCell align="center">1080p</TableCell>
            <TableCell align="center">4K</TableCell>
            <TableCell align="center">4K</TableCell>
          </TableRow>
          {/* Add more comparison rows */}
        </TableBody>
      </Table>
    </Paper>
  );

  return (
    <Container maxWidth="xl" className="premium-plans-container">
     <Grid container spacing={3} className="plans-grid">
        {plans.map(renderPlanCard)}
      </Grid>
      {/* Hero Section */}
      <Box className="plans-hero">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Typography variant="h2" className="hero-title">
            Choose Your Learning Journey
          </Typography>
          <Typography variant="h5" className="hero-subtitle">
            Unlock unlimited learning with StudyBuzz Premium
          </Typography>
          
          {/* Billing Toggle */}
          <Box className="billing-toggle">
            <Typography variant="body2">Bill</Typography>
            <ToggleButtonGroup
              value={billingCycle}
              exclusive
              onChange={(e, value) => value && setBillingCycle(value)}
              className="toggle-group"
            >
              <ToggleButton value="monthly">Monthly</ToggleButton>
              <ToggleButton value="annual">
                Annually
                <Chip label="Save 20%" size="small" color="success" sx={{ ml: 1 }} />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </motion.div>
      </Box>

      {/* Promo Section */}
      <Box className="promo-section">
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box className="promo-input">
              <TextField
                placeholder="Enter promo code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CardGiftcard />
                    </InputAdornment>
                  ),
                }}
                fullWidth
              />
              <Button
                variant="contained"
                onClick={handlePromoCode}
                disabled={loading || !promoCode}
              >
                Apply
              </Button>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box className="special-offers">
              <Button
                startIcon={<School />}
                onClick={() => setShowStudentVerification(true)}
                className="student-discount-btn"
              >
                Student? Get 20% off
              </Button>
              {isStudentVerified && (
                <Chip
                  icon={<CheckCircle />}
                  label="Student discount applied"
                  color="success"
                />
              )}
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Plans Grid */}
      <Grid container spacing={3} className="plans-grid">
  {/* Use the 'plans' variable from your useState hook */}
  {plans.map(renderPlanCard)}
</Grid>
      {/* Features Comparison */}
      <Box className="comparison-section">
        <Button
          variant="outlined"
          onClick={() => setComparePlans(!comparePlans)}
          startIcon={comparePlans ? <Close /> : <Info />}
        >
          {comparePlans ? 'Hide' : 'Compare'} all features
        </Button>
        
        <Collapse in={comparePlans}>
          {renderComparisonTable()}
        </Collapse>
      </Box>

      {/* Trust Badges */}
      <Box className="trust-section">
        <Grid container spacing={3} justifyContent="center">
          <Grid item>
            <Box className="trust-badge">
              <Security />
              <Typography>Secure Payment</Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box className="trust-badge">
              <Timer />
              <Typography>30-Day Guarantee</Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box className="trust-badge">
              <Support />
              <Typography>24/7 Support</Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box className="trust-badge">
              <Cancel />
              <Typography>Cancel Anytime</Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* FAQs */}
      <Box className="faq-section">
        <Typography variant="h4" className="section-title">
          Frequently Asked Questions
        </Typography>
        {faqs.map((faq, index) => (
          <Accordion key={index} className="faq-item">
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

      {/* Payment Form Dialog */}
      <Dialog
        open={showPaymentForm}
        onClose={() => setShowPaymentForm(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent>
          <PaymentForm
            plan={selectedPlan}
            price={selectedPlan ? calculatePrice(selectedPlan) : 0}
            billingCycle={billingCycle}
            discount={discount}
            isStudentVerified={isStudentVerified}
            onSuccess={() => {
              setShowPaymentForm(false);
              confetti({
                particleCount: 200,
                spread: 70,
                origin: { y: 0.6 }
              });
              toast.success('Welcome to Premium!');
              navigate('/dashboard');
            }}
            onCancel={() => setShowPaymentForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Student Verification Dialog */}
      <Dialog
        open={showStudentVerification}
        onClose={() => setShowStudentVerification(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Student Verification</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Verify your student status to get 20% off on all plans
          </Typography>
          <TextField
            fullWidth
            label="Student Email (.edu)"
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            placeholder="your.email@university.edu"
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowStudentVerification(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleStudentVerification}
            variant="contained"
            disabled={!studentEmail.endsWith('.edu')}
          >
            Verify
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PremiumPlans;