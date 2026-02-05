import { createContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    // Remove useNavigate here because AuthProvider might be outside Router in some setups, 
    // but usually inside. For safety, let's assume inside or handle navigation in components.
    // Actually, creating navigate here requires AuthProvider to be child of BrowserRouter.

    useEffect(() => {
        const checkUserLoggedIn = async () => {
            try {
                // Since we use httpOnly cookies, we can't read token directly.
                // We might need a "me" endpoint or just try to access a protected route?
                // Or better, persist user info in localStorage on login and validate?
                // Common MERN pattern with httpOnly cookie: 'Context' holds user state, 
                // but persistence is tricky without an endpoint to "get current user".

                // Let's assume we store non-sensitive user info in localStorage for persistence UI,
                // but verify with an API call if needed. 

                const storedUser = localStorage.getItem('userInfo');
                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        checkUserLoggedIn();
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        setUser(data);
        localStorage.setItem('userInfo', JSON.stringify(data));
        return data; // Return for component to handle navigation
    };

    const register = async (name, email, password, role) => {
        const { data } = await api.post('/auth/register', { name, email, password, role });
        setUser(data);
        localStorage.setItem('userInfo', JSON.stringify(data));
        return data;
    };

    const logout = async () => {
        await api.post('/auth/logout');
        setUser(null);
        localStorage.removeItem('userInfo');
        // Navigation should be handled by caller or use window.location.href
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
