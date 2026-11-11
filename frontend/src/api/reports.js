import apiClient from "./client";

export const getDailySales = (date) => apiClient.get("/sales/daily", { params: date ? { date } : {} }).then((r) => r.data);
export const getOrderSalesRecords = (date) => apiClient.get("/sales/orders", { params: date ? { date } : {} }).then((r) => r.data);

export const getWastage = (date) => apiClient.get("/wastage", { params: date ? { date } : {} }).then((r) => r.data);
export const createWastageRecord = (payload) => apiClient.post("/wastage", payload).then((r) => r.data);
export const deleteWastageRecord = (id) => apiClient.delete(`/wastage/${id}`);

export const getMyFeedback = () => apiClient.get("/feedback/my").then((r) => r.data);
export const submitFeedback = (payload) => apiClient.post("/feedback", payload).then((r) => r.data);
export const getAllFeedback = () => apiClient.get("/feedback").then((r) => r.data);

export const setStudentRestriction = (studentId, is_restricted) =>
  apiClient.patch(`/staff/students/${studentId}/restriction`, { is_restricted }).then((r) => r.data);

export const getDashboardSummary = () => apiClient.get("/staff/dashboard-summary").then((r) => r.data);
