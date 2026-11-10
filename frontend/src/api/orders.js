import apiClient from "./client";

export const placeOrder = (payload) => apiClient.post("/orders", payload).then((r) => r.data);
export const getOrder = (id) => apiClient.get(`/orders/${id}`).then((r) => r.data);
export const getMyOrders = () => apiClient.get("/orders/my").then((r) => r.data);
export const cancelOrder = (id) => apiClient.post(`/orders/${id}/cancel`).then((r) => r.data);
export const getAllOrders = (params) => apiClient.get("/orders", { params }).then((r) => r.data);
export const updateOrderStatus = (id, status) => apiClient.patch(`/orders/${id}/status`, { status }).then((r) => r.data);
export const verifyToken = (token) => apiClient.post("/orders/verify-token", { token }).then((r) => r.data);
export const getNoShows = () => apiClient.get("/orders/no-shows").then((r) => r.data);
