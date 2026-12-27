
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  getAdminPaymentStats,
  getAdminPayments,
  getAdminPaymentById,
} from "../services/adminPayment.service.js";

export const getPaymentStats = asyncHandler(async (req, res) => {
  const stats = await getAdminPaymentStats();

  res.status(200).json(
    new ApiResponse(
      200,
      "Payment statistics fetched successfully",
      stats
    )
  );
});

export const getAllPayments = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number(req.query.limit) || 10)
  );

  const result = await getAdminPayments({
    page,
    limit,
    search: String(req.query.search || ""),
    status: String(req.query.status || ""),
  });

  res.status(200).json(
    new ApiResponse(
      200,
      "Payments fetched successfully",
      result
    )
  );
});

export const getPaymentDetails = asyncHandler(async (req, res) => {
  const payment = await getAdminPaymentById(req.params.id);

  res.status(200).json(
    new ApiResponse(
      200,
      "Payment details fetched successfully",
      payment
    )
  );
});
