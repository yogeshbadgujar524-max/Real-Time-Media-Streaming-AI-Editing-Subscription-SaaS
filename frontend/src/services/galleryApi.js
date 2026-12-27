
import api from "@/lib/axios";

const galleryApi = {
  // Public: published images only
  getPublicImages: async () => {
    const response = await api.get("/gallery");
    return response.data.data.images ?? [];
  },

  // Admin: published and unpublished images
  getAdminImages: async () => {
    const response = await api.get("/gallery/admin");
    return response.data.data.images ?? [];
  },

  // Upload a new image
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/gallery", formData);
    return response.data.data;
  },

  // Replace an existing image
  replaceImage: async (id, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.patch(
      `/gallery/${id}/image`,
      formData
    );

    return response.data.data;
  },

  // Publish or unpublish an image
  updatePublishStatus: async (id, isPublished) => {
    const response = await api.patch(
      `/gallery/${id}/publish`,
      { isPublished }
    );

    return response.data.data;
  },

  // Delete an image
  deleteImage: async (id) => {
    const response = await api.delete(`/gallery/${id}`);
    return response.data;
  },
};

export const getGalleryImageUrl = (fileId) => {
  if (!fileId) return "";

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/+$/,
    ""
  );

  const mediaBase = apiBase.endsWith("/api")
    ? `${apiBase}/media`
    : `${apiBase}/api/media`;

  return `${mediaBase}/${fileId}`;
};

export default galleryApi;
