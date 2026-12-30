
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
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const name = formData.get("register-full-name").trim();
    const email = formData.get("register-email").trim();
    const password = formData.get("register-new-password");

    if (!email) {
      alert("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed");
      }

      alert("Registration successful! Please login.");
      navigate("/login");

    } catch (error) {
      console.error("Registration Error:", error);
      alert(error.message || "Unable to register. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">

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

          <h2>Create Your Account</h2>

          <p className="auth-subtitle">
            Join Eventora and discover amazing events.
          </p>

          <form onSubmit={handleRegister} autoComplete="off">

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

            <div className="auth-input">
              <Mail size={16} />
              <input
                type="email"
                name="register-email"
                placeholder="Email Address"
                required
                autoComplete="off"
              />
            </div>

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
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Sign Up"}
              {!loading && <ArrowRight size={17} />}
            </button>

          </form>

          <div className="auth-divider">
            <span>Or continue with</span>
          </div>

          <div className="social-buttons">
            <button type="button">G</button>
            <button type="button"></button>
          </div>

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
