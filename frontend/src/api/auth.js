import apiClient from "./client";

export const registerStudent = (payload) => apiClient.post("/auth/register", payload).then((r) => r.data);
export const login = (payload) => apiClient.post("/auth/login", payload).then((r) => r.data);
export const getMe = () => apiClient.get("/auth/me").then((r) => r.data);
