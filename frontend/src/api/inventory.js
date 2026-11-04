import apiClient from "./client";

export const getInventory = () => apiClient.get("/inventory").then((r) => r.data);
export const createInventoryItem = (payload) => apiClient.post("/inventory", payload).then((r) => r.data);
export const updateInventoryItem = (id, payload) => apiClient.put(`/inventory/${id}`, payload).then((r) => r.data);
export const addStock = (id, quantity_added) => apiClient.post(`/inventory/${id}/add-stock`, { quantity_added }).then((r) => r.data);
export const deleteInventoryItem = (id) => apiClient.delete(`/inventory/${id}`);
