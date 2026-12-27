
import { createContactMessage } from "../services/contact.service.js";

import { createContactSchema } from "../validators/contact.validator.js";

import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createContact = asyncHandler(async (req, res) => {
  // Validate incoming form data
  const data = createContactSchema.parse(req.body);

  // Save contact message to MongoDB
  const contactMessage = await createContactMessage(data);

  // Return successful response
  res.status(201).json(
    new ApiResponse(201, "Your message has been submitted successfully", {
      contactMessage: {
        id: contactMessage._id,
        name: contactMessage.name,
        email: contactMessage.email,
        subject: contactMessage.subject,
        status: contactMessage.status,
        createdAt: contactMessage.createdAt,
      },
    })
  );
});
