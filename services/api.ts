import axios from "axios";

function getSessionId(): string {
  const SESSION_KEY = "detalheprata:cart-session-id";
  
  if (typeof window === "undefined") {
    return "";
  }

  let sessionId = localStorage.getItem(SESSION_KEY);

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  
  return sessionId;
}

// Em produção, use variáveis de ambiente: process.env.NEXT_PUBLIC_API_URL
export const api = axios.create({
  //baseURL: "http://localhost:8080/api",
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api",
});

api.interceptors.request.use((config) => {
  // Garante que estamos pegando o token correto usado no Login
  const token = localStorage.getItem("authToken"); 
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const sessionId = getSessionId();
  if (sessionId) {
    config.headers['X-Session-Id'] = sessionId;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});