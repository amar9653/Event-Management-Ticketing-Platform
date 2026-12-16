
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight
} from "lucide-react";

import "../styles/Login.css";
import "../styles/VerifyOTP.css";

function VerifyOTP() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const navigate = useNavigate();

  // Handle OTP Input
  const handleChange = (value, index) => {
    if (!/^[0-9]*$/.test(value)) return;

    const updatedOTP = [...otp];

    updatedOTP[index] = value.slice(-1);

    setOtp(updatedOTP);

    // Automatically move to next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  // Handle OTP Verification
  const handleVerify = (e) => {
    e.preventDefault();

    const enteredOTP = otp.join("");

    if (enteredOTP.length !== 6) {
      alert("Please enter the complete 6-digit OTP.");
      return;
    }

    alert("OTP submitted successfully!");

    // Navigate to Reset Password page
    navigate("/reset-password");
  };

  // Handle Resend OTP
  const handleResend = () => {
    setOtp(["", "", "", "", "", ""]);

    document.getElementById("otp-0")?.focus();

    alert("Resend OTP will work after backend integration.");
  };

  return (
    <div className="auth-page">

      <div className="auth-card otp-card">

        {/* Left Image */}
        <div className="auth-image">
          <img
            src="/images/auth-side.webp"
            alt="Eventora concert"
          />
        </div>

        {/* OTP Form */}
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

            {/* OTP Inputs */}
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

            {/* Verify Button */}
            <button
              type="submit"
              className="auth-submit"
            >
              Verify OTP
              <ArrowRight size={17} />
            </button>

          </form>

          {/* Resend OTP */}
          <p className="resend-text">
            Didn't receive the code?{" "}

            <button
              type="button"
              onClick={handleResend}
            >
              Resend OTP
            </button>
          </p>

          {/* Back Button */}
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
