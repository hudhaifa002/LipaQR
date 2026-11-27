
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getServices = async () => {
  const response = await api.get("/services");
  return response.data;
};

export const getTransactions = async () => {
  const response = await api.get("/transactions");
  return response.data;
};

export const checkBackend = async () => {
  const response = await api.get("/health");
  return response.data;
};

export default api;
