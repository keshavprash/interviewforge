import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

export const getAuthToken = () => window.sessionStorage.getItem("interviewos_token");

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.message) error.message = error.response.data.message;
    return Promise.reject(error);
  }
);
