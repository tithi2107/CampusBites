import apiClient from "./client";

export const placeOrder = (payload) => apiClient.post("/orders", payload).then((r) => r.data);
