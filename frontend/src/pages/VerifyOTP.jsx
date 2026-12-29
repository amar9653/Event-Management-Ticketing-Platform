import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";
import "../styles/VerifyOTP.css";

function VerifyOTP() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const handleChange = (value, index) => {
    if (!/^[0-9]*$/.test(value)) return;

    const updatedOTP = [...otp];
    updatedOTP[index] = value.slice(-1);
    setOtp(updatedOTP);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    const enteredOTP = otp.join("");

    if (enteredOTP.length !== 6) {
      alert("Please enter the complete 6-digit OTP.");
      return;
    }

    if (!email) {
      alert("Email not found. Please request OTP again.");
      navigate("/forgot-password");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            otp: enteredOTP
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Invalid OTP");
        return;
      }

      alert("OTP verified successfully!");

      navigate("/reset-password", {
        state: { email }
      });

    } catch (error) {
      alert("Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      navigate("/forgot-password");
      return;
    }

    try {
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
        alert(data.message || "Unable to resend OTP");
        return;
      }

      setOtp(["", "", "", "", "", ""]);
      document.getElementById("otp-0")?.focus();

      alert("New OTP sent to your email!");

    } catch (error) {
      alert("Server connection failed.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card otp-card">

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

          <div className="otp-icon">
            <ShieldCheck size={30} />
          </div>

          <h2>Verify Your OTP</h2>

          <p className="auth-subtitle">
            Enter the 6-digit verification code sent to your registered email.
          </p>

          <form onSubmit={handleVerify}>

            <div className="otp-inputs">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={(e) =>
                    handleChange(e.target.value, index)
                  }
                  required
                />
              ))}
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify OTP"}
              {!loading && <ArrowRight size={17} />}
            </button>

          </form>

          <p className="resend-text">
            Didn't receive the code?{" "}
            <button type="button" onClick={handleResend}>
              Resend OTP
            </button>
          </p>

          <p className="auth-bottom">
            <Link to="/forgot-password">
              <ArrowLeft size={15} />
              Back
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default VerifyOTP;
