import { Router } from "express";
import { createUser, getUserById } from "../controllers/userController.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = Router();

router.post("/", createUser);
router.get("/:id", validateObjectId("id"), getUserById);

export default router;
