import React, { useState } from 'react';
import { Container, Paper, Box, TextField, Button, Typography } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ResetPassword = () => {
const { token } = useParams();
const navigate = useNavigate();
const [password, setPassword] = useState('');

const handleSubmit = async (e) => {
e.preventDefault();
try {
    await axios.post(`/api/auth/reset-password/${encodeURIComponent(token)}`, { password });
toast.success('Password reset successful');
navigate('/login');
} catch (err) {
toast.error(err.response?.data?.message || 'Failed to reset password');
}
};

return (
<Container maxWidth="sm" sx={{ mt: 6 }}>
<Paper sx={{ p: 3 }}>
<Typography variant="h5" gutterBottom>Reset Password</Typography>
<Box component="form" onSubmit={handleSubmit}>
<TextField
fullWidth
label="New Password"
type="password"
value={password}
onChange={(e)=>setPassword(e.target.value)}
sx={{ mb: 2 }}
/>
<Button type="submit" variant="contained">Update Password</Button>
</Box>
</Paper>
</Container>
);
};

export default ResetPassword;