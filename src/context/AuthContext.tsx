/**
 * Auth context - manages login state and student identity
 * Persists token and user; provides login/logout
 */

import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {clearAuth, getStoredUser, getToken, setStoredUser, setToken} from '../api/tokenStorage';
import {login as loginApi} from '../api/authApi';
import type {AuthUser, StudentLoginDetails} from '../types';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  studentDetails: StudentLoginDetails | null;
  loginPassword: string | null;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  startDemo: () => void;
  logout: () => Promise<void>;
  updateUserLocally: (
    updatedDetails: Partial<StudentLoginDetails>
  ) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
    studentDetails: null,
    loginPassword: null,
  });

  const loadStoredAuth = useCallback(async () => {
    try {
      const [token, user] = await Promise.all([getToken(), getStoredUser()]);
      setState(prev => ({
        ...prev,
        token,
        user: user as AuthUser | null,
        isLoading: false,
        isAuthenticated: !!(token && user),
        studentDetails:
          user?.login_user_details as unknown as StudentLoginDetails | null,
      }));
    } catch {
      setState(prev => ({...prev, isLoading: false}));
    }
  }, []);

  useEffect(() => {
    loadStoredAuth();
  }, [loadStoredAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const {token, user} = await loginApi({email, password});
    await Promise.all([
      setToken(token),
      setStoredUser({
        id: user.id,
        college_id: user.college_id,
        name: user.name,
        email: user.email,
        academic_year_id: user.academic_year_id,
        login_user_details: user.login_user_details,
      }),
    ]);
    setState({
      token,
      user,
      isLoading: false,
      isAuthenticated: true,
      studentDetails: user.login_user_details as unknown as StudentLoginDetails | null,
      loginPassword: password,
    });
  }, []);

  const startDemo = useCallback(() => {
    setState(prev => ({
      ...prev,
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: true,
      studentDetails: null,
      loginPassword: null,
    }));
  }, []);
  const updateUserLocally = useCallback(
    (updatedDetails: Partial<StudentLoginDetails>) => {
      setState(prev => {
        if (!prev.user) return prev;
  
        const updatedUser: AuthUser = {
          ...prev.user,
          name: `${updatedDetails.first_name ?? prev.user.login_user_details?.first_name ?? ''} ${
            updatedDetails.last_name ?? prev.user.login_user_details?.last_name ?? ''
          }`.trim(),
          login_user_details: {
            ...prev.user.login_user_details,
            ...updatedDetails,
          },
        };
  
        setStoredUser(updatedUser);
  
        return {
          ...prev,
          user: updatedUser,
          studentDetails:
            updatedUser.login_user_details as StudentLoginDetails,
        };
      });
    },
    [],
  );

  const logout = useCallback(async () => {
    await clearAuth();
    setState({
      token: null,
      user: null,
      isLoading: false,
      isAuthenticated: false,
      studentDetails: null,
      loginPassword: null,
    });
  }, []);

  const value: AuthContextValue = {
    ...state,
    login,
    startDemo,
    logout,
    updateUserLocally, 
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
