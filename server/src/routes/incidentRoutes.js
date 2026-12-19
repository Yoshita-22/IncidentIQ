import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  listIncidents,
  createIncident,
} from "../controllers/incidentController.js";

const router = Router();

router.use(requireAuth);

router.get("/", listIncidents);
router.post("/", createIncident);

export default router;
