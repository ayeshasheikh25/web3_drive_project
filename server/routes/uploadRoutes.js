import express from "express";
import { upload } from "../middleware/pinataUploadFile.js";
import {
  uploadFile,
  fetchData,
  deleteFile,
} from "../controller/uploadController.js";
import { auth } from "../middleware/auth.js";

const routes = express.Router();

routes.post("/api/upload", auth, upload.array("files"), uploadFile);
routes.post("/api/data", auth, fetchData);
routes.post("/api/deleteFile/:cid", auth, deleteFile);
export default routes;
