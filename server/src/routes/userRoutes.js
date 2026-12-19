import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { listEngineers } from "../controllers/userController.js";

const router = Router();

router.get(
  "/engineers",
  requireAuth,
  requireRole("Admin", "Team Lead"),
  listEngineers
);

export default router;
