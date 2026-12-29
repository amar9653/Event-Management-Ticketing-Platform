import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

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
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!email) {
      alert("Please verify your OTP first.");
      navigate("/forgot-password");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Password reset failed");
        return;
      }

      alert("Password updated successfully! Please login.");

      navigate("/login");

    } catch (error) {
      alert("Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card reset-card">

        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        <div className="auth-form-section">

          <div className="auth-logo">
            <span>◈</span> Eventora.
          </div>

          <h2>Reset Password</h2>

          <p className="auth-subtitle">
            Create a new password for your Eventora account.
          </p>

          <form onSubmit={handleResetPassword} autoComplete="off">

            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showPassword ? "text" : "password"}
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
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showConfirmPassword ? "text" : "password"}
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
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password"}
              {!loading && <ArrowRight size={17} />}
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

export default ResetPassword;;
