import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";
import {
  addLuggage,
  createCheckpoint,
  createEquipmentItem,
  deleteCheckpoint,
  deleteEquipmentItem,
  deleteLuggage,
  getCheckpointDetail,
  getCheckpoints,
  getEquipment,
  getLuggage,
  scanLuggage,
  setEquipmentHandover,
  unscanLuggage,
} from "../controllers/fieldOpsController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize(["ADMIN", "STAFF"]));

router.get("/packages/:packageId/equipment", getEquipment);
router.post("/packages/:packageId/equipment/items", createEquipmentItem);
router.delete("/equipment/items/:itemId", deleteEquipmentItem);
router.put("/equipment/handovers", setEquipmentHandover);

router.get("/packages/:packageId/luggage", getLuggage);
router.post("/packages/:packageId/luggage", addLuggage);
router.delete("/luggage/:luggageId", deleteLuggage);

router.get("/packages/:packageId/checkpoints", getCheckpoints);
router.post("/packages/:packageId/checkpoints", createCheckpoint);
router.get("/checkpoints/:checkpointId", getCheckpointDetail);
router.delete("/checkpoints/:checkpointId", deleteCheckpoint);
router.post("/checkpoints/:checkpointId/scans", scanLuggage);
router.delete("/checkpoints/:checkpointId/scans/:luggageId", unscanLuggage);

export default router;
