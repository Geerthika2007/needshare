import api from "./api";

export const ITEM_CATEGORIES = [
  "Books",
  "Laptops",
  "Cameras",
  "Bicycles",
  "Tools",
  "Electronics",
  "Sports Equipment",
  "Home Appliances",
  "Farming Equipment",
  "Other",
];

export const itemService = {
  async getItems(params = {}) {
    const { data } = await api.get("/items", { params });
    return data;
  },

  async getMyItems() {
    const { data } = await api.get("/items/my");
    return data;
  },

  async getItemById(id) {
    const { data } = await api.get(`/items/${id}`);
    return data;
  },

  async createItem(formData, onUploadProgress) {
    const { data } = await api.post("/items", formData, {
      onUploadProgress,
    });
    return data;
  },

  async updateItem(id, formData, onUploadProgress) {
    const { data } = await api.put(`/items/${id}`, formData, {
      onUploadProgress,
    });
    return data;
  },

  async deleteItem(id) {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
};
