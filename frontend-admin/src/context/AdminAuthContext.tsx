import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AdminUser } from '../types';

interface AdminAuthContextType {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    const saved = localStorage.getItem('camerarental_admin_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return null;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (admin) {
      localStorage.setItem('camerarental_admin_user', JSON.stringify(admin));
    } else {
      localStorage.removeItem('camerarental_admin_user');
    }
  }, [admin]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const normalized = email.trim().toLowerCase();
      if (normalized !== 'admin.senayan@camerarental.id' || password !== 'Password123#') {
        throw new Error(
          'Email atau kata sandi staf tidak valid. Gunakan akun demo staf Senayan.'
        );
      }
      const user: AdminUser = {
        id: 'adm-senayan-01',
        name: 'Rian Pratama (Staff Ops)',
        email: normalized,
        role: 'admin',
        assigned_counter: 'Counter Senayan Raya',
      };
      setAdmin(user);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
