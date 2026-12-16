
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();

    alert("Login form submitted!");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Left Concert Image */}
        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        {/* Login Form */}
        <div className="auth-form-section">

          {/* Logo */}
          <div className="auth-logo">
            <span>◈</span> Eventora.
          </div>

          <h2>Welcome Back!</h2>

          <p className="auth-subtitle">
            Log in to continue exploring your favourite events.
          </p>

          <form
            onSubmit={handleLogin}
            autoComplete="off"
          >

            {/* Mobile Number */}
            <div className="auth-input">
              <Phone size={16} />

              <input
                type="tel"
                name="login-mobile"
                placeholder="Mobile Number"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                title="Enter a valid 10-digit mobile number"
                autoComplete="off"
              />
            </div>

            {/* Password */}
            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showPassword ? "text" : "password"}
                name="login-password"
                placeholder="Password"
                required
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>

            {/* Remember Me and Forgot Password */}
            <div className="auth-options">

              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(e.target.checked)
                  }
                />

                Remember Me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>

            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="auth-submit"
            >
              Login <ArrowRight size={17} />
            </button>

          </form>

          {/* Social Login */}
          <div className="auth-divider">
            <span>Or continue with</span>
          </div>

          <div className="social-buttons">
            <button type="button">G</button>
            <button type="button"></button>
          </div>

          {/* Registration Link */}
          <p className="auth-bottom">
            Don't have an account?{" "}
            <Link to="/register">Sign Up</Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
