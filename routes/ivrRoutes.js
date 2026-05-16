import express from "express";

import {
  makeCall,
  answerCall,
  verifyOtp,
  handleLanguage,
  handleMenu,
} from "../controllers/ivrController.js";

const router = express.Router();

router.post("/make-call", makeCall);

router.post("/answer", answerCall);

router.post("/verify-otp", verifyOtp);

router.post("/language", handleLanguage);

router.post("/menu", handleMenu);

export default router;
