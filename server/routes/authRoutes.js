import express from "express";
const authRoutes = express.Router();
import {
  connectAndCreateToken,
  destroyToken,
} from "../controller/authController.js";

authRoutes.post("/auth/login", connectAndCreateToken);
authRoutes.get("/auth/logout", destroyToken);
export default authRoutes;
