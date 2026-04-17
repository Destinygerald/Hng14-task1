import { Router } from "express";
import {
  createProfile,
  deleteProfile,
  getAllProfile,
  getProfile,
} from "../controllers/index.js";
import { asyncHandler } from "../middleware/error-handler.js";

export const Routes = Router();

Routes.post("/", asyncHandler(createProfile));
Routes.get("/:id", asyncHandler(getProfile));
Routes.get("/", asyncHandler(getAllProfile));
Routes.delete("/:id", asyncHandler(deleteProfile));
