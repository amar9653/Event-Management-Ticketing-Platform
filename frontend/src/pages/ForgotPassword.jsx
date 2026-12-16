
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  ArrowLeft,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";
import "../styles/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const navigate = useNavigate();

  // Handle Forgot Password
  const handleSubmit = (e) => {
    e.preventDefault();

    // Frontend demonstration only
    alert("Password reset request submitted!");

    // Navigate to OTP verification page
    navigate("/verify-otp", {
      state: { email: email }
    });
  };

  return (
    <div className="auth-page">

      <div className="auth-card forgot-card">

        {/* Left Image */}
        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        {/* Forgot Password Form */}
        <div className="auth-form-section">

          {/* Logo */}
          <div className="auth-logo">
            <span>◈</span> Eventora.
          </div>

          <h2>Forgot Password?</h2>

          <p className="auth-subtitle">
            Enter your registered email address to reset your password.
          </p>

          <form
            onSubmit={handleSubmit}
            autoComplete="off"
          >

            {/* Email Input */}
            <div className="auth-input">
              <Mail size={16} />

              <input
                type="email"
                name="forgot-email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
                autoComplete="off"
              />
            </div>

            {/* Reset Password Button */}
            <button
              type="submit"
              className="auth-submit"
            >
              Reset Password
              <ArrowRight size={17} />
            </button>

          </form>

          {/* Back to Login */}
          <p className="auth-bottom">
            <Link to="/login">
              <ArrowLeft size={15} />
              Back to Login
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
