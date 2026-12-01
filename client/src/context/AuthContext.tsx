'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '../lib/i18n';
import { apiRequest } from '../lib/api';
import { detectDeviceLocation } from '../lib/location';

export interface UserStats {
  dispatchesCount: number;
  rfqsCount: number;
  subsCount: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: string;
  preferredLang: string;
  avatarUrl?: string;
  walletBalance?: number;
  stats?: UserStats;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  lang: Language;
  t: any;
  setLang: (lang: Language) => void;
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { name: string; phone: string; email?: string; password: string }) => Promise<{ success: boolean; error?: string }>;
  sendOtp: (phone: string) => Promise<{ success: boolean; otp?: string; error?: string }>;
  verifyOtp: (phone: string, otp: string, name?: string) => Promise<{ success: boolean; isNewUser?: boolean; error?: string }>;
  updateProfile: (data: { name?: string; email?: string; preferredLang?: string; avatarUrl?: string }) => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
  loginAsDemoUser: (email: string) => Promise<void>;
  logout: () => void;
  userCoords: { lat: number; lng: number; address: string; city?: string; area?: string };
  setUserCoords: (coords: { lat: number; lng: number; address: string; city?: string; area?: string }) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [lang, setLangState] = useState<Language>('en'); // STRICTLY DEFAULT TO ENGLISH
  const [userCoords, setUserCoordsState] = useState<{ lat: number; lng: number; address: string; city?: string; area?: string }>({
    lat: 8.4875,
    lng: 76.9525,
    address: 'Nemom, Thiruvananthapuram',
    city: 'Thiruvananthapuram',
    area: 'Nemom'
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLoc = localStorage.getItem('shortedge_location_v1');
      if (savedLoc) {
        try {
          const parsed = JSON.parse(savedLoc);
          if (parsed && parsed.address) {
            setUserCoordsState(parsed);
            return; // Respect user's saved or previously detected location instead of overwriting on reload
          }
        } catch {}
      }

      // Proactively detect real device GPS location on first visit
      detectDeviceLocation()
        .then((loc) => {
          if (loc && loc.address) {
            setUserCoordsState(loc);
            localStorage.setItem('shortedge_location_v1', JSON.stringify(loc));
          }
        })
        .catch((err) => {
          console.warn('GPS location detection skipped or unavailable:', err);
        });
    }
  }, []);

  const setUserCoords = (coords: { lat: number; lng: number; address: string; city?: string; area?: string }) => {
    setUserCoordsState(coords);
    if (typeof window !== 'undefined') {
      localStorage.setItem('shortedge_location_v1', JSON.stringify(coords));
    }
  };

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('shortedge_lang_v2', newLang);
    }
  };

  const saveAuthSession = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('shortedge_token', newToken);
      localStorage.setItem('shortedge_user', JSON.stringify(newUser));
    }
  };

  const refreshUser = async () => {
    try {
      const res = await apiRequest('/auth/me');
      if (res.success && res.user) {
        setUser(res.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('shortedge_user', JSON.stringify(res.user));
        }
      }
    } catch (err) {
      console.warn('Failed to refresh user stats:', err);
    }
  };

  const login = async (identifier: string, password: string) => {
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password })
      });

      if (res.success && res.token && res.user) {
        saveAuthSession(res.token, res.user);
        await refreshUser();
        return { success: true };
      }
      return { success: false, error: res.error || 'Login failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  const register = async (data: { name: string; phone: string; email?: string; password: string }) => {
    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...data, role: 'USER' })
      });

      if (res.success && res.token && res.user) {
        saveAuthSession(res.token, res.user);
        await refreshUser();
        return { success: true };
      }
      return { success: false, error: res.error || 'Registration failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed' };
    }
  };

  const sendOtp = async (phone: string) => {
    try {
      const res = await apiRequest('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ phone })
      });
      if (res.success) {
        return { success: true, otp: res.otp };
      }
      return { success: false, error: res.error || 'Failed to send OTP' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to send OTP' };
    }
  };

  const verifyOtp = async (phone: string, otp: string, name?: string) => {
    try {
      const res = await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ phone, otp, name })
      });

      if (res.success && res.token && res.user) {
        saveAuthSession(res.token, res.user);
        await refreshUser();
        return { success: true, isNewUser: Boolean(res.isNewUser) };
      }
      return { success: false, error: res.error || 'Invalid OTP' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Invalid OTP' };
    }
  };

  const updateProfile = async (data: { name?: string; email?: string; preferredLang?: string; avatarUrl?: string }) => {
    try {
      const res = await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
      if (res.success && res.user) {
        setUser(prev => prev ? { ...prev, ...res.user } : res.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('shortedge_user', JSON.stringify(res.user));
        }
        return { success: true };
      }
      return { success: false, error: res.error || 'Update failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Update failed' };
    }
  };

  const loginAsDemoUser = async (email: string) => {
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: email,
          password: 'Password@123'
        })
      });

      if (res.token && res.user) {
        saveAuthSession(res.token, res.user);
        await refreshUser();
      }
    } catch (err) {
      console.error('Demo login error:', err);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('shortedge_token');
      localStorage.removeItem('shortedge_user');
    }
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('shortedge_lang_v2') as Language;
    if (savedLang && translations[savedLang]) {
      setLangState(savedLang);
    } else {
      setLangState('en'); // STRICT DEFAULT TO ENGLISH
    }

    const savedToken = localStorage.getItem('shortedge_token');
    const savedUser = localStorage.getItem('shortedge_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
        refreshUser();
      } catch (e) {
        setUser(null);
      }
    } else {
      // Clean guest state for real user onboarding/login
      setUser(null);
    }
  }, []);

  const t = translations[lang] || translations.en;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        lang,
        t,
        setLang,
        login,
        register,
        sendOtp,
        verifyOtp,
        updateProfile,
        refreshUser,
        loginAsDemoUser,
        logout,
        userCoords,
        setUserCoords
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
