import apiClient from "./client";

export const getMenu = (date) => apiClient.get("/menu", { params: date ? { date } : {} }).then((r) => r.data);
export const getMenuItem = (id) => apiClient.get(`/menu/${id}`).then((r) => r.data);
