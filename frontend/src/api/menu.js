import apiClient from "./client";

export const getMenu = (date) => apiClient.get("/menu", { params: date ? { date } : {} }).then((r) => r.data);
export const getMenuItem = (id) => apiClient.get(`/menu/${id}`).then((r) => r.data);
export const createMenuItem = (payload) => apiClient.post("/menu", payload).then((r) => r.data);
export const updateMenuItem = (id, payload) => apiClient.put(`/menu/${id}`, payload).then((r) => r.data);
export const deleteMenuItem = (id) => apiClient.delete(`/menu/${id}`).then((r) => r.data);
