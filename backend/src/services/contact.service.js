
import ContactMessage from "../models/ContactMessage.model.js";

export const createContactMessage = async (data) => {
  const contactMessage = await ContactMessage.create({
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
  });

  return contactMessage;
};
