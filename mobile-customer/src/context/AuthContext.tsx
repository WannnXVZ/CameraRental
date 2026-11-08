import React, { createContext, useContext, useState } from 'react';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>({
    id: 'usr-mob-01',
    name: 'Budi Pratama',
    email: 'budi.pratama@example.com',
    phone: '081289123456',
    role: 'customer',
    is_ktp_verified: true,
  });

  const login = async (email: string, _password?: string) => {
    const isNew = email.includes('citra');
    setUser({
      id: 'usr-mob-' + Date.now(),
      name: isNew
        ? 'Citra Dewi'
        : email
            .split('@')[0]
            .replace(/[._]/g, ' ')
            .replace(/\b\w/g, (l) => l.toUpperCase()),
      email,
      phone: '081289123456',
      role: 'customer',
      is_ktp_verified: !isNew,
    });
  };

  const logout = () => {
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
