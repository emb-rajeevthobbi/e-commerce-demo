import { Router } from "express";
import { createOrder, getOrderById, getOrders } from "../controllers/orderController.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = Router();

router.get("/", getOrders);
router.get("/:id", validateObjectId("id"), getOrderById);
router.post("/", createOrder);

export default router;
