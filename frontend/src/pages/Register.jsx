
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";
import "../styles/Register.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  // Handle Registration
  const handleRegister = (e) => {
    e.preventDefault();

    alert("Registration successful! Please login.");

    navigate("/login");
  };

  return (
    <div className="auth-page">

      <div className="auth-card register-card">

        {/* Left Concert Image */}
        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        {/* Registration Form */}
        <div className="auth-form-section">

          {/* Logo */}
          <div className="auth-logo">
            <span>◈</span> Eventora.
          </div>

          <h2>Create Your Account</h2>

          <p className="auth-subtitle">
            Join Eventora and discover amazing events.
          </p>

          <form
            onSubmit={handleRegister}
            autoComplete="off"
          >

            {/* Full Name */}
            <div className="auth-input">
              <User size={16} />

              <input
                type="text"
                name="register-full-name"
                placeholder="Full Name"
                required
                autoComplete="off"
              />
            </div>

            {/* Mobile Number */}
            <div className="auth-input">
              <Phone size={16} />

              <input
                type="tel"
                name="register-mobile"
                placeholder="Mobile Number"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                title="Enter a valid 10-digit mobile number"
                autoComplete="off"
              />
            </div>

            {/* Email Address */}
            <div className="auth-input">
              <Mail size={16} />

              <input
                type="email"
                name="register-email"
                placeholder="Email Address (Optional)"
                autoComplete="off"
              />
            </div>

            {/* Create Password */}
            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showPassword ? "text" : "password"}
                name="register-new-password"
                placeholder="Create Password"
                required
                minLength={8}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>

            {/* Sign Up Button */}
            <button
              type="submit"
              className="auth-submit"
            >
              Sign Up <ArrowRight size={17} />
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

          {/* Login Link */}
          <p className="auth-bottom">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;
