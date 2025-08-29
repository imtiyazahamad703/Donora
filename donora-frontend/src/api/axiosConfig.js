import axios from 'axios';

// Backend ka base URL set karte hain.
// Jab aap production mein deploy karenge, toh isko apne live backend URL se replace karna hoga.
const API_BASE_URL = 'http://localhost:8181/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Har outgoing request se pehle token add karega
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Local Storage se token uthayenge
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Agar token hai toh Authorization header mein add karenge
    }
    return config;
  },
  (error) => {
    return Promise.reject(error); // Koi error ho toh reject kar denge
  }
);

// Response Interceptor: Server responses ko handle karega, especially 401 Unauthorized
axiosInstance.interceptors.response.use(
  (response) => {
    return response; // Successful response ko waapas bhej denge
  },
  (error) => {
    // Agar response 401 (Unauthorized) hai toh user ko logout kar denge
    if (error.response && error.response.status === 401) {
      // Yahan hum AuthContext se logout function ko call karenge.
      // Abhi hum yahan direct window.location.href = '/login'; kar rahe hain.
      // Jab AuthContext ban jayega, tab isko AuthContext.logout() se replace karenge.
      console.error("Unauthorized! Logging out...");
      localStorage.removeItem('token'); // Token remove karenge
      localStorage.removeItem('user'); // User data bhi remove karenge
      window.location.href = '/login'; // User ko login page par redirect kar denge
    }
    return Promise.reject(error); // Baaki errors ko reject kar denge
  }
);

export default axiosInstance;