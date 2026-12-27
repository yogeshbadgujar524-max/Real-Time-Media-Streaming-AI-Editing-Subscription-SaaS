
import express from "express";
import rateLimit from "express-rate-limit";

import { createContact } from "../controllers/contact.controller.js";

const router = express.Router();

// Limit public contact submissions to reduce spam
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact requests. Please try again after 15 minutes.",
  },
});

// Public contact form submission
router.post("/", contactLimiter, createContact);

export default router;
