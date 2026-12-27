import api from "@/lib/axios";

const categoryApi = {
  getAll: async () => {
    const response = await api.get("/categories");
    return response.data.data.categories ?? [];
  },

  getBySlug: async (slug) => {
    const response = await api.get(`/categories/${slug}`);
    return response.data.data.category;
  },
};

export default categoryApi;