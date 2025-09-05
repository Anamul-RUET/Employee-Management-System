import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AdminLogin.css';

const Login = () => {
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  axios.defaults.withCredentials = true;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await axios.post(
        'http://localhost:3000/auth/adminlogin',
        values
      );
      if (result.data && result.data.loginStatus) {
        localStorage.setItem('valid', 'true');
        if (result.data.token) {
          localStorage.setItem('token', result.data.token);
          axios.defaults.headers.common['Authorization'] =
            `Bearer ${result.data.token}`;
        }
        navigate('/dashboard');
      } else {
        setError(result.data?.Error || 'Login failed');
      }
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data?.Error || `Server error: ${err.response.status}`
        );
      } else if (err.request) {
        setError('No response from server. Is the backend running?');
      } else {
        setError(err.message);
      }
      console.error('Login error', err);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card shadow-lg">
        <h2 className="login-title">Admin Login</h2>
        <p className="login-subtitle">Access your dashboard</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter email"
              autoComplete="off"
              onChange={(e) =>
                setValues({ ...values, email: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              onChange={(e) =>
                setValues({ ...values, password: e.target.value })
              }
            />
          </div>

          <button type="submit" className="btn-gradient w-100">
            Log in
          </button>

          <div className="form-extra">
            <label className="checkbox">
              <input type="checkbox" /> I agree to the terms & conditions
            </label>
            <a href="/forgot" className="forgot-link">
              Forgot password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
