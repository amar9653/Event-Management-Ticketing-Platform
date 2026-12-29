const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

// =====================================
// BREVO SMTP CONFIGURATION
// =====================================

const transporter = nodemailer.createTransport({
    host: process.env.BREVO_SMTP_HOST,
    port: Number(process.env.BREVO_SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.BREVO_SMTP_USER,
        pass: process.env.BREVO_SMTP_KEY
    }
});

// =====================================
// REGISTER USER
// =====================================

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "attendee"
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Register Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};


// =====================================
// LOGIN USER
// =====================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};


// =====================================
// FORGOT PASSWORD - SEND REAL OTP
// =====================================

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Email is not registered"
            });
        }

        // Generate 6 digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Store hashed OTP
        user.resetOTP = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        user.resetOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
        user.resetOTPVerified = false;

        await user.save();

        // Send real email through Brevo
        await transporter.sendMail({
            from: {
                name: "Eventora",
                address: process.env.BREVO_SENDER_EMAIL
            },
            to: user.email,
            subject: "Eventora Password Reset OTP",
            text: `Hello ${user.name},

Your Eventora password reset OTP is: ${otp}

This OTP is valid for 10 minutes.

If you did not request this password reset, please ignore this email.

Regards,
Eventora Team`
        });

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully to your email"
        });
} catch (error) {
    console.error("========== BREVO ERROR ==========");
    console.error("Message:", error?.message);
    console.error("Code:", error?.code);
    console.error("Response:", error?.response);
    console.error("Full Error:", error);
    console.error("=================================");

    return res.status(500).json({
        success: false,
        message: "Unable to send OTP. Check Brevo SMTP configuration."
    });
}
};


// =====================================
// VERIFY OTP
// =====================================

const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user || !user.resetOTP || !user.resetOTPExpiry) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        if (user.resetOTPExpiry < new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired"
            });
        }

        const hashedOTP = crypto
            .createHash("sha256")
            .update(String(otp))
            .digest("hex");

        if (hashedOTP !== user.resetOTP) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        user.resetOTPVerified = true;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully"
        });

    } catch (error) {
        console.error("OTP Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        });
    }
};


// =====================================
// RESET PASSWORD
// =====================================

const resetPassword = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and new password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user || !user.resetOTPVerified) {
            return res.status(400).json({
                success: false,
                message: "Please verify OTP first"
            });
        }

        user.password = await bcrypt.hash(password, 10);

        // Clear OTP after successful reset
        user.resetOTP = null;
        user.resetOTPExpiry = null;
        user.resetOTPVerified = false;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Password reset failed"
        });
    }
};


// =====================================
// GET PROTECTED PROFILE
// =====================================

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        console.error("Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    verifyOTP,
    resetPassword,
    getProfile
};