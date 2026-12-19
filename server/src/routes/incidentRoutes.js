import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  listIncidents,
  createIncident,
  getIncident,
  updateIncident,
  updateSeverity,
  assignIncident,
} from "../controllers/incidentController.js";

const router = Router();

router.use(requireAuth);

router.get("/", listIncidents);
router.post("/", createIncident);
router.get("/:id", getIncident);
router.patch("/:id", requireRole("Admin", "Team Lead"), updateIncident);
router.patch(
  "/:id/severity",
  requireRole("Admin", "Team Lead"),
  updateSeverity
);
router.patch("/:id/assign", requireRole("Admin", "Team Lead"), assignIncident);

export default router;
