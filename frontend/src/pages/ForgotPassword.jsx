import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, ArrowRight } from "lucide-react";

import "../styles/Login.css";
import "../styles/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to send OTP");
        return;
      }

      alert("OTP sent successfully to your email!");

      navigate("/verify-otp", {
        state: { email }
      });

    } catch (error) {
      alert("Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card forgot-card">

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

          <h2>Forgot Password?</h2>

          <p className="auth-subtitle">
            Enter your registered email address to reset your password.
          </p>

          <form onSubmit={handleSubmit} autoComplete="off">

            <div className="auth-input">
              <Mail size={16} />

              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Sending OTP..." : "Send OTP"}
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

export default ForgotPassword;