import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const socialLogin = useAuthStore((state) => state.socialLogin);
  
  // 1. Ek ref banayein tracking ke liye
  const hasCalledLogin = useRef(false);

  useEffect(() => {
    const token = searchParams.get('token');
    const userStr = searchParams.get('user');

    // 2. Check karein ke kahin ye dobara toh nahi chal raha
    if (token && userStr && !hasCalledLogin.current) {
      try {
        hasCalledLogin.current = true; // Mark as called
        const user = JSON.parse(userStr);
        
        socialLogin(token, user);
        
        toast.success('Login successful');
        navigate('/dashboard');
      } catch (error) {
        console.error("Auth error", error);
        toast.error('Login failed');
        navigate('/login');
      }
    }
  }, [searchParams, socialLogin, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p>Completing login...</p>
    </div>
  );
}