import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  Divider,
  IconButton,
  InputAdornment,
  Alert,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Avatar,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  CreditCard,
  Lock,
  Check,
  ArrowBack,
  ArrowForward,
  Security,
  Visibility,
  VisibilityOff,
  AccountBalance,
  PhoneAndroid,
  QrCode2,
  Google,
  Apple,
  Payment,
  LocalOffer,
  Timer,
  Info,
  Warning,
  CheckCircle,
  Cancel,
  ContentCopy,
  Download
} from '@mui/icons-material';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Payment.css';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

const paymentMethods = [
  { id: 'card', name: 'Credit/Debit Card', icon: <CreditCard /> },
  { id: 'upi', name: 'UPI', icon: <PhoneAndroid /> },
  { id: 'netbanking', name: 'Net Banking', icon: <AccountBalance /> },
  { id: 'paypal', name: 'PayPal', icon: <Payment /> },
  { id: 'googlepay', name: 'Google Pay', icon: <Google /> },
  { id: 'applepay', name: 'Apple Pay', icon: <Apple /> }
];

const PaymentFormContent = ({ plan, price, billingCycle, discount, isStudentVerified, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  
  const [activeStep, setActiveStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [succeeded, setSucceeded] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  
  const [billingInfo, setBillingInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US'
  });
  
  const [cardInfo, setCardInfo] = useState({
    saveCard: false,
    useExisting: false,
    selectedCard: null
  });
  
  const [upiInfo, setUpiInfo] = useState({
    upiId: ''
  });
  
  const [bankInfo, setBankInfo] = useState({
    bank: '',
    accountNumber: '',
    ifsc: ''
  });
  
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [autoRenew, setAutoRenew] = useState(true);

  const steps = ['Billing Info', 'Payment Method', 'Review & Pay'];

  useEffect(() => {
    // Create payment intent
    createPaymentIntent();
  }, []);

  const createPaymentIntent = async () => {
    try {
      const response = await axios.post('/api/payments/create-intent', {
        amount: price * 100, // Convert to cents
        planId: plan.id,
        billingCycle
      });
      setClientSecret(response.data.clientSecret);
    } catch (error) {
      console.error('Error creating payment intent:', error);
      setError('Failed to initialize payment');
    }
  };

  const validateBillingInfo = () => {
    const errors = {};
    
    if (!billingInfo.name) errors.name = 'Name is required';
    if (!billingInfo.email) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingInfo.email)) {
      errors.email = 'Invalid email address';
    }
    if (!billingInfo.phone) errors.phone = 'Phone is required';
    if (!billingInfo.address) errors.address = 'Address is required';
    if (!billingInfo.city) errors.city = 'City is required';
    if (!billingInfo.zip) errors.zip = 'ZIP code is required';
    
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (activeStep === 0 && !validateBillingInfo()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!acceptedTerms) {
      toast.error('Please accept the terms and conditions');
      return;
    }
    
    if (!stripe || !elements) return;
    
    setProcessing(true);
    setError(null);
    
    try {
      let paymentResult;
      
      if (paymentMethod === 'card') {
        const card = elements.getElement(CardElement);
        
        paymentResult = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: card,
            billing_details: {
              name: billingInfo.name,
              email: billingInfo.email,
              phone: billingInfo.phone,
              address: {
                line1: billingInfo.address,
                city: billingInfo.city,
                state: billingInfo.state,
                postal_code: billingInfo.zip,
                country: billingInfo.country
              }
            }
          }
        });
      } else if (paymentMethod === 'upi') {
        // Handle UPI payment
        paymentResult = await handleUPIPayment();
      } else if (paymentMethod === 'netbanking') {
        // Handle Net Banking payment
        paymentResult = await handleNetBankingPayment();
      }
      
      if (paymentResult.error) {
        setError(paymentResult.error.message);
        toast.error(paymentResult.error.message);
      } else {
        setSucceeded(true);
        
        // Save subscription details
        await axios.post('/api/subscriptions/create', {
          planId: plan.id,
          billingCycle,
          paymentIntentId: paymentResult.paymentIntent.id,
          autoRenew
        });
        
        toast.success('Payment successful!');
        
        // Send confirmation email
        await sendConfirmationEmail();
        
        if (onSuccess) {
          setTimeout(onSuccess, 2000);
        }
      }
    } catch (error) {
      setError('Payment failed. Please try again.');
      toast.error('Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleUPIPayment = async () => {
    // Simulate UPI payment
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ paymentIntent: { id: 'upi_' + Date.now() } });
      }, 2000);
    });
  };

  const handleNetBankingPayment = async () => {
    // Simulate Net Banking payment
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ paymentIntent: { id: 'netbanking_' + Date.now() } });
      }, 2000);
    });
  };

  const sendConfirmationEmail = async () => {
    try {
      await axios.post('/api/emails/payment-confirmation', {
        email: billingInfo.email,
        plan: plan.name,
        amount: price,
        billingCycle
      });
    } catch (error) {
      console.error('Error sending confirmation email:', error);
    }
  };

  const renderBillingInfo = () => (
    <Box className="billing-info-section">
      <Typography variant="h6" gutterBottom>
        Billing Information
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Full Name"
            value={billingInfo.name}
            onChange={(e) => setBillingInfo({ ...billingInfo, name: e.target.value })}
            required
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={billingInfo.email}
            onChange={(e) => setBillingInfo({ ...billingInfo, email: e.target.value })}
            required
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Phone Number"
            value={billingInfo.phone}
            onChange={(e) => setBillingInfo({ ...billingInfo, phone: e.target.value })}
            required
          />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Address"
            value={billingInfo.address}
            onChange={(e) => setBillingInfo({ ...billingInfo, address: e.target.value })}
            required
          />
        </Grid>
        
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="City"
            value={billingInfo.city}
            onChange={(e) => setBillingInfo({ ...billingInfo, city: e.target.value })}
            required
          />
        </Grid>
        
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="State/Province"
            value={billingInfo.state}
            onChange={(e) => setBillingInfo({ ...billingInfo, state: e.target.value })}
          />
        </Grid>
        
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="ZIP/Postal Code"
            value={billingInfo.zip}
            onChange={(e) => setBillingInfo({ ...billingInfo, zip: e.target.value })}
            required
          />
        </Grid>
        
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel>Country</InputLabel>
            <Select
              value={billingInfo.country}
              onChange={(e) => setBillingInfo({ ...billingInfo, country: e.target.value })}
              label="Country"
            >
              <MenuItem value="US">United States</MenuItem>
              <MenuItem value="IN">India</MenuItem>
              <MenuItem value="GB">United Kingdom</MenuItem>
              <MenuItem value="CA">Canada</MenuItem>
              <MenuItem value="AU">Australia</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </Box>
  );

  const renderPaymentMethod = () => (
    <Box className="payment-method-section">
      <Typography variant="h6" gutterBottom>
        Payment Method
      </Typography>
      
      <RadioGroup
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
      >
        <Grid container spacing={2}>
          {paymentMethods.map((method) => (
            <Grid item xs={12} sm={6} md={4} key={method.id}>
              <Card
                className={`payment-method-card ${paymentMethod === method.id ? 'selected' : ''}`}
                onClick={() => setPaymentMethod(method.id)}
              >
                <CardContent>
                  <FormControlLabel
                    value={method.id}
                    control={<Radio />}
                    label={
                      <Box className="payment-method-label">
                        {method.icon}
                        <Typography>{method.name}</Typography>
                      </Box>
                    }
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </RadioGroup>
      
      <Box className="payment-details" sx={{ mt: 3 }}>
        {paymentMethod === 'card' && (
          <Box className="card-payment">
            <Alert severity="info" icon={<Security />} sx={{ mb: 2 }}>
              Your payment information is encrypted and secure
            </Alert>
            
            <Box className="stripe-card-element">
              <CardElement
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                    },
                  },
                }}
              />
            </Box>
            
            <FormControlLabel
              control={
                <Checkbox
                  checked={cardInfo.saveCard}
                  onChange={(e) => setCardInfo({ ...cardInfo, saveCard: e.target.checked })}
                />
              }
              label="Save card for future payments"
              sx={{ mt: 2 }}
            />
          </Box>
        )}
        
        {paymentMethod === 'upi' && (
          <Box className="upi-payment">
            <TextField
              fullWidth
              label="UPI ID"
              placeholder="example@paytm"
              value={upiInfo.upiId}
              onChange={(e) => setUpiInfo({ ...upiInfo, upiId: e.target.value })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <QrCode2 />
                  </InputAdornment>
                ),
              }}
            />
            
            <Box className="upi-apps" sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>
                Or pay using:
              </Typography>
              <Box className="app-icons">
                <img src="/images/gpay.png" alt="Google Pay" />
                <img src="/images/phonepe.png" alt="PhonePe" />
                <img src="/images/paytm.png" alt="Paytm" />
              </Box>
            </Box>
          </Box>
        )}
        
        {paymentMethod === 'netbanking' && (
          <Box className="netbanking-payment">
            <FormControl fullWidth>
              <InputLabel>Select Bank</InputLabel>
              <Select
                value={bankInfo.bank}
                onChange={(e) => setBankInfo({ ...bankInfo, bank: e.target.value })}
                label="Select Bank"
              >
                <MenuItem value="sbi">State Bank of India</MenuItem>
                <MenuItem value="hdfc">HDFC Bank</MenuItem>
                <MenuItem value="icici">ICICI Bank</MenuItem>
                <MenuItem value="axis">Axis Bank</MenuItem>
                <MenuItem value="kotak">Kotak Bank</MenuItem>
              </Select>
            </FormControl>
          </Box>
        )}
      </Box>
    </Box>
  );

  const renderReview = () => (
    <Box className="review-section">
      <Typography variant="h6" gutterBottom>
        Order Summary
      </Typography>
      
      <Card className="order-summary">
        <CardContent>
          <Box className="summary-item">
            <Typography variant="subtitle1">{plan.name} Plan</Typography>
            <Typography variant="h6">${plan.price}</Typography>
          </Box>
          
          {billingCycle === 'annual' && (
            <Box className="summary-item">
              <Typography variant="body2" color="success.main">
                Annual discount (20% off)
              </Typography>
              <Typography variant="body2" color="success.main">
                -${(plan.price * 12 * 0.2).toFixed(2)}
              </Typography>
            </Box>
          )}
          
          {discount > 0 && (
            <Box className="summary-item">
              <Typography variant="body2" color="success.main">
                Promo discount ({discount}% off)
              </Typography>
              <Typography variant="body2" color="success.main">
                -${(price * discount / 100).toFixed(2)}
              </Typography>
            </Box>
          )}
          
          {isStudentVerified && (
            <Box className="summary-item">
              <Typography variant="body2" color="success.main">
                Student discount (20% off)
              </Typography>
              <Typography variant="body2" color="success.main">
                -${(price * 0.2).toFixed(2)}
              </Typography>
            </Box>
          )}
          
          <Divider sx={{ my: 2 }} />
          
          <Box className="summary-total">
            <Typography variant="h6">Total</Typography>
            <Typography variant="h5" color="primary">
              ${price.toFixed(2)}
              {billingCycle === 'annual' && (
                <Typography variant="caption" color="textSecondary">
                  /year
                </Typography>
              )}
            </Typography>
          </Box>
        </CardContent>
      </Card>
      
      <Box className="terms-section" sx={{ mt: 3 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
            />
          }
          label={
            <Typography variant="body2">
              I agree to the Terms of Service and Privacy Policy
            </Typography>
          }
        />
        
        <FormControlLabel
          control={
            <Checkbox
              checked={autoRenew}
              onChange={(e) => setAutoRenew(e.target.checked)}
            />
          }
          label={
            <Typography variant="body2">
              Auto-renew subscription
            </Typography>
          }
        />
      </Box>
      
      <Alert severity="info" sx={{ mt: 2 }}>
        <Typography variant="body2">
          You can cancel your subscription anytime from your account settings.
          30-day money-back guarantee applies.
        </Typography>
      </Alert>
    </Box>
  );

  if (succeeded) {
    return (
      <Box className="payment-success">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <CheckCircle className="success-icon" />
          <Typography variant="h4">Payment Successful!</Typography>
          <Typography variant="body1" color="textSecondary">
            Thank you for subscribing to {plan.name} plan
          </Typography>
          <Typography variant="body2" sx={{ mt: 2 }}>
            A confirmation email has been sent to {billingInfo.email}
          </Typography>
          <Button
            variant="contained"
            onClick={onSuccess}
            startIcon={<ArrowForward />}
            sx={{ mt: 3 }}
          >
            Go to Dashboard
          </Button>
        </motion.div>
      </Box>
    );
  }

  return (
    <Box className="payment-form-container">
      <Box className="form-header">
        <IconButton onClick={onCancel}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h5">Complete Your Purchase</Typography>
        <Box className="security-badge">
          <Lock fontSize="small" />
          <Typography variant="caption">Secure Payment</Typography>
        </Box>
      </Box>
      
      <Stepper activeStep={activeStep} orientation="vertical">
        {steps.map((label, index) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
            <StepContent>
              {index === 0 && renderBillingInfo()}
              {index === 1 && renderPaymentMethod()}
              {index === 2 && renderReview()}
              
              <Box className="step-actions">
                {index > 0 && (
                  <Button onClick={handleBack}>
                    Back
                  </Button>
                )}
                {index < steps.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    disabled={processing}
                  >
                    Continue
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={processing || !acceptedTerms}
                    startIcon={processing ? <CircularProgress size={20} /> : <Lock />}
                  >
                    {processing ? 'Processing...' : `Pay $${price.toFixed(2)}`}
                  </Button>
                )}
              </Box>
            </StepContent>
          </Step>
        ))}
      </Stepper>
      
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

const PaymentForm = (props) => (
  <Elements stripe={stripePromise}>
    <PaymentFormContent {...props} />
  </Elements>
);

export default PaymentForm;