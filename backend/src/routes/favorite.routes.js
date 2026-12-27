import express from "express";

import {
  add,
  remove,
  getAll,
  check,
} from "../controllers/favorite.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// All favorite APIs require authentication.
router.use(authMiddleware);

router.get("/", getAll);

router.post("/", add);

router.delete("/", remove);

router.get("/check/:songId", check);

export default router;