import axios from "axios";

export default axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:3000",
  timeout: 10000,
  withCredentials: false,
});
