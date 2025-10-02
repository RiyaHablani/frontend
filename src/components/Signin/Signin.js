import React, { useState } from 'react';
import './Signin.css';

const Signin = ({ onSwitchToSignup, onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    // Check credentials against db.json data
    const validUsers = [
      {
        username: "smaarek",
        email: "stephane.maarek@example.com",
        password: "hashed_password"
      }
    ];
    
    const user = validUsers.find(u => 
      u.username === formData.username && u.password === formData.password
    );
    
    if (user) {
      console.log('Login successful:', user);
      onLoginSuccess(user);
    } else {
      setError('Invalid username or password');
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="signin-container">
      <div className="signin-card">
        <h1 className="product-name">Product Name</h1>
        <h2 className="welcome-text">Welcome!</h2>
        <p className="signin-subtitle">Sign in to your Learning account</p>
        
        <form onSubmit={handleSubmit} className="signin-form">
          <div className="form-group">
            <input
              type="text"
              name="username"
              placeholder="User Name"
              value={formData.username}
              onChange={handleInputChange}
              className="form-input"
              required
            />
          </div>
          
          <div className="form-group password-group">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              className="form-input"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? '👁️' : '🚫'}
            </button>
          </div>
          
          <div className="options-row">
            <div className="remember-me">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="checkbox"
              />
              <label htmlFor="remember" className="checkbox-label">
                Remember me
              </label>
            </div>
            <a href="#" className="forgot-password">
              Forgot Password?
            </a>
          </div>
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <button type="submit" className="signin-button">
            SIGN IN
          </button>
        </form>
        
        <p className="register-text">
          Don't have account yet? <span className="register-link" onClick={onSwitchToSignup}>Register now</span>
        </p>
      </div>
    </div>
  );
};

export default Signin;
