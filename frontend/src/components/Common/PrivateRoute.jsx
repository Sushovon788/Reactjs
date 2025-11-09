import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PrivateRoute = ({ children, adminOnly = false }) => {
  // const { isAuthenticated, user } = useSelector(state => state.auth);

  const userCheck = localStorage.getItem('user');

  if(!userCheck){ 
    return <Navigate to="/login" />;
  }
  if (adminOnly && userCheck?.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default PrivateRoute;