import apiClient from "./client";

export const getDailySales = (date) => apiClient.get("/sales/daily", { params: date ? { date } : {} }).then((r) => r.data);
export const getOrderSalesRecords = (date) => apiClient.get("/sales/orders", { params: date ? { date } : {} }).then((r) => r.data);
