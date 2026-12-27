import api from "@/lib/axios";

const songApi = {
  getFeatured: async () => {
    const response = await api.get("/songs/featured");
    return response.data.data.songs ?? [];
  },

  getAll: async (params = {}) => {
    const response = await api.get("/songs", { params });
    return response.data.data;
  },

  addFavorite: async (songId) => {
    const response = await api.post("/favorites", { songId });
    return response.data.data;
  },

  removeFavorite: async (songId) => {
    const response = await api.delete("/favorites", {
      data: { songId },
    });
    return response.data;
  },

  getFavorites: async (params = {}) => {
    const response = await api.get("/favorites", { params });
    return response.data.data;
  },
};

export default songApi;