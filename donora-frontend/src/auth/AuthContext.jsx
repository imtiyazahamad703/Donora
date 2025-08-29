import React, { createContext, useState, useEffect, useContext } from 'react';
import axiosInstance from '../api/axiosInstance'; // Hamara banaya hua axios instance
import { useNavigate } from 'react-router-dom'; // Routing ke liye

// AuthContext banate hain jise components access kar payenge
const AuthContext = createContext(null);

// Custom hook to use AuthContext easily
export const useAuth = () => {
  return useContext(AuthContext);
};

// AuthProvider component jo saari application ko wrap karega
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // User object (id, name, email, role, etc.)
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Login status
  const [loading, setLoading] = useState(true); // Loading state while checking auth
  const navigate = useNavigate(); // Routing ke liye

  // Jab component mount ho, toh local storage se user/token load karein
  useEffect(() => {
    const loadUser = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user'); // User data bhi store kiya hai

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setIsAuthenticated(true);
          // Yahan aap token ki validity bhi check kar sakte hain agar zaroori ho
          // Jaise ki, ek backend endpoint ko call karke token validate karna.
          // Abhi ke liye, agar token aur user data hai, toh authenticated maan lenge.
        } catch (error) {
          console.error("Failed to parse user from localStorage", error);
          logout(); // Parsing error par logout kar do
        }
      }
      setLoading(false); // Loading complete
    };

    loadUser();
  }, []); // Sirf ek baar run ho component mount par

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await axiosInstance.post('/auth/login', { email, password });
      const { token, ...userData } = response.data; // Response mein se token aur baaki user data nikalenge

      localStorage.setItem('token', token); // Token ko local storage mein save karenge
      localStorage.setItem('user', JSON.stringify(userData)); // User data ko bhi save karenge (JSON stringify karke)

      setUser(userData);
      setIsAuthenticated(true);
      setLoading(false);
      // Depending on the role, navigate to their respective dashboard
      const role = userData.role.toLowerCase(); // Role ko lowercase mein convert karein
      navigate(`/dashboard/${role}`); // Jaise /dashboard/individual, /dashboard/business, /dashboard/ngo
      return true; // Login successful
    } catch (error) {
      setLoading(false);
      console.error("Login failed:", error.response?.data || error.message);
      // Specific error handling jaise wrong credentials
      if (error.response?.status === 401) {
        throw new Error("Invalid credentials. Please try again.");
      }
      throw new Error(error.response?.data?.message || "Login failed due to an unexpected error.");
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    navigate('/login'); // Logout ke baad login page par redirect
  };

  // Context value jo children components ko provide kiya jayega
  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
  };

  // Jab tak loading complete na ho, tab tak null return karenge ya loading indicator dikhayenge
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen text-2xl">Loading application...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
      {children} {/* Sari application iske andar render hogi */}
    </AuthContext.Provider>
  );
};