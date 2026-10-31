import apiClient from "./client";

export const getPickupSlots = (date) => apiClient.get("/pickup-slots", { params: date ? { date } : {} }).then((r) => r.data);
export const getAllPickupSlots = (date) =>
  apiClient.get("/pickup-slots", { params: { date, active_only: false } }).then((r) => r.data);
export const createPickupSlot = (payload) => apiClient.post("/pickup-slots", payload).then((r) => r.data);
export const updatePickupSlot = (id, payload) => apiClient.put(`/pickup-slots/${id}`, payload).then((r) => r.data);
export const deletePickupSlot = (id) => apiClient.delete(`/pickup-slots/${id}`);
