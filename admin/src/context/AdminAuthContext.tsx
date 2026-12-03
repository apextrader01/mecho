'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminApiRequest } from '../lib/api';

interface AdminContextType {
  adminUser: any | null;
  token: string | null;
  stats: any | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  refreshStats: () => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [adminUser, setAdminUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshStats = async () => {
    try {
      const res = await adminApiRequest('/admin/dashboard-stats');
      if (res.success && res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to refresh stats:', err);
    }
  };

  const login = async (identifier: string, password: string) => {
    try {
      const res = await adminApiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password })
      });

      if (res.token && res.user) {
        if (res.user.role !== 'ADMIN') {
          return { success: false, error: 'Access denied: Admin privileges are required.' };
        }
        setToken(res.token);
        setAdminUser(res.user);
        localStorage.setItem('shortedge_admin_token', res.token);
        await refreshStats();
        return { success: true };
      }

      return { success: false, error: res.error || 'Invalid Admin credentials' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to sign in' };
    }
  };

  const logout = () => {
    setToken(null);
    setAdminUser(null);
    setStats(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('shortedge_admin_token');
    }
  };

  useEffect(() => {
    const verifySavedSession = async () => {
      const savedToken = typeof window !== 'undefined' ? localStorage.getItem('shortedge_admin_token') : null;
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await adminApiRequest('/auth/me');
        if (res.success && res.user && res.user.role === 'ADMIN') {
          setToken(savedToken);
          setAdminUser(res.user);
          await refreshStats();
        } else {
          logout();
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifySavedSession();
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        token,
        stats,
        loading,
        login,
        refreshStats,
        logout
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
