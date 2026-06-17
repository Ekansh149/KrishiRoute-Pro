import React, { useEffect, useState } from 'react';
import { useUser, RedirectToSignIn } from '@clerk/clerk-react';
import { Navigate, useNavigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('Farmer' | 'Transporter')[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoaded } = useUser();
  const [role, setRole] = useState<string | null>(null);
  const [isLoadingRole, setIsLoadingRole] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoaded && user) {
      const syncUser = async () => {
        try {
          const response = await fetch('http://localhost:3001/api/auth/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clerkId: user.id,
              name: user.fullName || user.username || 'User',
              email: user.primaryEmailAddress?.emailAddress || '',
            }),
          });
          const data = await response.json();
          if (response.ok && data.success) {
            const userRole = data.user.role;
            setRole(userRole);
            if (userRole === 'None') {
              navigate('/select-role');
            }
          }
        } catch (err) {
          console.error('Auth sync error:', err);
        } finally {
          setIsLoadingRole(false);
        }
      };

      syncUser();
    } else if (isLoaded && !user) {
      setIsLoadingRole(false);
    }
  }, [isLoaded, user, navigate]);

  if (!isLoaded || (user && isLoadingRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <RedirectToSignIn />;
  }

  if (role === 'None') {
    // Let RoleSelection handle this path
    if (window.location.pathname === '/select-role') {
      return <>{children}</>;
    }
    return <Navigate to="/select-role" />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role as any)) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
}
