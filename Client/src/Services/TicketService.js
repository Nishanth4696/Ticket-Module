import axios from "axios";
import { TICKET_SERVICE_URL } from "../config";

// Create an axios instance
const ticketClient = axios.create({
  baseURL: TICKET_SERVICE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to include the token in headers
ticketClient.interceptors.request.use(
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
const TicketAPI = {
  // Get Tickets API
  getTickets: () => ticketClient.get("/api/tickets"),

  // Get Ticket by ID API
  getTicketById: (id) => ticketClient.get(`/api/tickets/${id}`),

  // Update Ticket API
  updateTicket: (data) => ticketClient.put(`/api/tickets`, data),
};

export { TicketAPI };
