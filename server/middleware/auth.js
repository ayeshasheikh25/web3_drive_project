import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const auth = (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: "token not found" });
    }
    const decode = jwt.verify(token, process.env.secret_key);
    req.user = decode;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
