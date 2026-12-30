
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";
import "../styles/ResetPassword.css";

function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  const handleResetPassword = (e) => {
    e.preventDefault();

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    alert("Password reset successfully! Please login.");

    navigate("/login");
  };

  return (
    <div className="auth-page">

      <div className="auth-card reset-card">

        {/* Left Image */}
        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        {/* Reset Password Form */}
        <div className="auth-form-section">

          <div className="auth-logo">
            <span>◈</span> Eventora.
          </div>

          <h2>Reset Password</h2>

          <p className="auth-subtitle">
            Create a new password for your Eventora account.
          </p>

          <form
            onSubmit={handleResetPassword}
            autoComplete="off"
          >

            {/* New Password */}
            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showPassword ? "text" : "password"}
                name="new-password"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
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

            {/* Confirm Password */}
            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirm-password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>

            {/* Update Password */}
            <button
              type="submit"
              className="auth-submit"
            >
              Update Password
              <ArrowRight size={17} />
            </button>

          </form>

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

export default ResetPassword;
