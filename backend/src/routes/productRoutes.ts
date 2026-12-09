import { Router } from "express";
import { createProduct, getProductById, getProducts } from "../controllers/productController.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = Router();

router.get("/", getProducts);
router.get("/:id", validateObjectId("id"), getProductById);
router.post("/", createProduct);

export default router;
