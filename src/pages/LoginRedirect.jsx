import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginRedirect({ user }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    if (user.role === 'admin') {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  }, [user, navigate]);

  return null;
}
