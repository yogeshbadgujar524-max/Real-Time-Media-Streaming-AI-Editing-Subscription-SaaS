import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  createPlanSchema,
  updatePlanSchema,
} from "../validators/plan.validator.js";

import {
  createPlan,
  getActivePlans,
  getAllPlans,
  updatePlan,
  deletePlan,
} from "../services/plan.service.js";

export const createPlanController = asyncHandler(
  async (req, res) => {
    const data = createPlanSchema.parse(req.body);

    const plan = await createPlan(data);

    res.status(201).json(
      new ApiResponse(201, plan, "Plan created successfully")
    );
  }
);

export const getPlansController = asyncHandler(
  async (req, res) => {
    const plans =
      req.user?.role === "admin"
        ? await getAllPlans()
        : await getActivePlans();

    res.status(200).json(
      new ApiResponse(200, plans, "Plans fetched successfully")
    );
  }
);

export const updatePlanController = asyncHandler(
  async (req, res) => {
    const data = updatePlanSchema.parse(req.body);

    const plan = await updatePlan(req.params.id, data);

    res.status(200).json(
      new ApiResponse(200, plan, "Plan updated successfully")
    );
  }
);

export const deletePlanController = asyncHandler(
  async (req, res) => {
    await deletePlan(req.params.id);

    res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Plan deleted successfully"
      )
    );
  }
);