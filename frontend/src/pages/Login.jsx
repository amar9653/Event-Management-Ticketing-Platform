
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const email = formData.get("login-email");
    const password = formData.get("login-password");

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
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

      if (!response.ok || !data.success || !data.token) {
        throw new Error(data.message || "Login failed");
      }

      // Remove previous login session
      localStorage.removeItem("eventoraToken");
      localStorage.removeItem("eventoraUser");
      sessionStorage.removeItem("eventoraToken");
      sessionStorage.removeItem("eventoraUser");

      // Save login details
      const storage = rememberMe ? localStorage : sessionStorage;

      storage.setItem("eventoraToken", data.token);
      storage.setItem("eventoraUser", JSON.stringify(data.user));

      alert("Login successful!");

      // Redirect based on user role
      if (data.user.role === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else {
       const redirectPath = location.state?.from || "/events";

navigate(redirectPath, {
  state: location.state?.bookingData || null,
  replace: true
});
      }

    } catch (error) {
      alert(error.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        <div className="auth-form-section">

          <div className="auth-logo">
            <span>◆</span> Eventora.
          </div>

          <h2>Welcome Back!</h2>

          <p className="auth-subtitle">
            Log in to continue exploring your favourite events.
          </p>

          <form onSubmit={handleLogin} autoComplete="off">

            <div className="auth-input">
              <Mail size={16} />

              <input
                type="email"
                name="login-email"
                placeholder="Email Address"
                required
                autoComplete="off"
              />
            </div>

            <div className="auth-input">
              <Lock size={16} />

              <input
                type={showPassword ? "text" : "password"}
                name="login-password"
                placeholder="Password"
                required
                autoComplete="current-password"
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

            <div className="auth-options">

              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>

            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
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
            Don't have an account?{" "}
            <Link to="/register">Sign Up</Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
