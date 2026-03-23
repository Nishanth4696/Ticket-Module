import axios from "axios";
import { LOGIN_SERVICE_URL } from "../config";

// Create an axios instance
const authClient = axios.create({
  baseURL: LOGIN_SERVICE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to include the token in headers
authClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("userData"); // Replace with your token retrieval logic
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// API methods
const AuthAPI = {
  //Resgistration API
  createUser: (data) => authClient.post("/api/auth/register", data),

  // Login API
  loginUser: (email, password) =>
    authClient.post(`/api/auth/login`, { email, password }),
};

export { AuthAPI };
