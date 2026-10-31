import apiClient from "./client";

export const placeOrder = (payload) => apiClient.post("/orders", payload).then((r) => r.data);
export const getOrder = (id) => apiClient.get(`/orders/${id}`).then((r) => r.data);
