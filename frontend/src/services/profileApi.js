
import api from "@/lib/axios";

const profileApi = {
  getProfile: async () => {
    const response = await api.get("/auth/me");
    return response.data.data.user;
  },

  updateProfile: async (data) => {
    const response = await api.patch("/auth/profile", data);
    return response.data.data.user;
  },

  changePassword: async (data) => {
    const response = await api.patch("/auth/password", data);
    return response.data;
  },

  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
      "/media/upload/avatar",
      formData
    );

    return response.data.data.user;
  },
};

export default profileApi;
