const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    console.log("Authorization Header Present:", !!authHeader);

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Token missing"
        });
    }

    const token = authHeader.startsWith("Bearer ")
        ? authHeader.substring(7).trim()
        : "";

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Invalid token format"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log("JWT Verified Successfully");

        req.user = decoded;
        next();

    } catch (error) {
        console.log("JWT Error Name:", error.name);
        console.log("JWT Error Message:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = authMiddleware;
