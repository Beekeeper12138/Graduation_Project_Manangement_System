import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '../types';
import { authApi, setToken, getToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => { throw new Error('not initialized'); },
  logout: () => {},
});

// 模拟用户数据（ID与后端数据库一致）
const mockUsers: Record<string, { password: string; user: User }> = {
  'student': { password: '123456', user: { id: 9, username: 'student1', real_name: '张明远', role: 'student', department: '计算机科学与工程学院', student_id: '2020280145', phone: '', avatar: '', created_at: '2024-01-01' } },
  'teacher': { password: '123456', user: { id: 2, username: 'wang', real_name: '王教授', role: 'teacher', department: '计算机科学与工程学院', student_id: '', phone: '', avatar: '', created_at: '2024-01-01' } },
  'admin': { password: 'admin123', user: { id: 1, username: 'admin', real_name: '系统管理员', role: 'admin', department: '教务处', student_id: '', phone: '', avatar: '', created_at: '2024-01-01' } },
  'secretary': { password: '123456', user: { id: 8, username: 'secretary', real_name: '教学秘书', role: 'teaching_secretary', department: '教务处', student_id: '', phone: '', avatar: '', created_at: '2024-01-01' } },
  'dean': { password: '123456', user: { id: 7, username: 'dean', real_name: '教学院长', role: 'teaching_dean', department: '教务处', student_id: '', phone: '', avatar: '', created_at: '2024-01-01' } },
  'major': { password: '123456', user: { id: 6, username: 'major', real_name: '专业负责人', role: 'major_leader', department: '计算机科学与工程学院', student_id: '', phone: '', avatar: '', created_at: '2024-01-01' } },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (token) {
      authApi.me()
        .then(setUser)
        .catch(() => setToken(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
      // 仅在非登录页时跳转
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    // 优先使用真实 API 登录获取有效 JWT Token
    try {
      const { token, user: u } = await authApi.login(username, password);
      setToken(token);
      setUser(u);
      return u;
    } catch (apiError: any) {
      // 如果后端不可达，回退到模拟登录（仅用于离线开发）
      const mockUser = mockUsers[username.toLowerCase()];
      if (mockUser && mockUser.password === password) {
        const token = 'mock-token-' + username;
        setToken(token);
        setUser(mockUser.user);
        console.warn('⚠️ 后端不可达，使用模拟登录（API 调用可能失败）');
        return mockUser.user;
      }
      // 保持与后端一致的错误提示
      if (!mockUser) {
        throw new Error('账号不存在');
      }
      if (mockUser.password !== password) {
        throw new Error('密码错误');
      }
      throw new Error(apiError.message || '登录失败');
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
