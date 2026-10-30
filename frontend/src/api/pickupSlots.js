import apiClient from "./client";

export const getPickupSlots = (date) => apiClient.get("/pickup-slots", { params: date ? { date } : {} }).then((r) => r.data);
