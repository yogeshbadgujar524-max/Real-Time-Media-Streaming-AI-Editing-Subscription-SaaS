import mongoose from "mongoose";

import Plan from "../models/Plan.model.js";
import Subscription from "../models/Subscription.model.js";
import ApiError from "../utils/ApiError.js";

export const createPlan = async (data) => {
  const existingPlan = await Plan.findOne({
    name: data.name,
  });

  if (existingPlan) {
    throw new ApiError(409, "This plan already exists");
  }

  return Plan.create(data);
};

export const getActivePlans = async () => {
  return Plan.find({ isActive: true }).sort({
    price: 1,
  });
};

export const getAllPlans = async () => {
  return Plan.find().sort({ price: 1 });
};

export const updatePlan = async (planId, data) => {
  if (!mongoose.isValidObjectId(planId)) {
    throw new ApiError(400, "Invalid plan ID");
  }

  if (data.name) {
    const duplicate = await Plan.findOne({
      name: data.name,
      _id: { $ne: planId },
    });

    if (duplicate) {
      throw new ApiError(409, "This plan already exists");
    }
  }

  const plan = await Plan.findByIdAndUpdate(
    planId,
    { $set: data },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!plan) {
    throw new ApiError(404, "Plan not found");
  }

  return plan;
};

export const deletePlan = async (planId) => {
  if (!mongoose.isValidObjectId(planId)) {
    throw new ApiError(400, "Invalid plan ID");
  }

  const plan = await Plan.findById(planId);

  if (!plan) {
    throw new ApiError(404, "Plan not found");
  }

  const subscriptionExists = await Subscription.exists({
    plan: planId,
  });

  if (subscriptionExists) {
    throw new ApiError(
      400,
      "This plan is already used by subscriptions. Deactivate it instead of deleting it."
    );
  }

  await plan.deleteOne();

  return plan;
};