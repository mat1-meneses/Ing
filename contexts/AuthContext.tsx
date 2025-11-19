import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

export type UserRole = 'admin' | 'client';

interface User {
  id: string;
  username: string;
  nombre: string;
  telefono?: string;
  role: UserRole;
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isClient: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
}

interface RegisterData {
  username: string;
  password: string;
  nombre: string;
  telefono?: string;
  role?: UserRole;
}

// Default admin credentials - In production, this should be in a secure database
const DEFAULT_ADMIN = {
  id: 'admin-001',
  username: 'admin',
  password: 'admin123', // In production, this should be hashed
  nombre: 'Administrador',
  role: 'admin' as UserRole,
  createdAt: new Date('2024-01-01')
};

// Simulated user database - In production, this would be a real database
const USERS_STORAGE_KEY = 'app_users';
const CURRENT_USER_KEY = 'current_user';
const SESSION_TOKEN_KEY = 'session_token';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Simple password hashing (In production, use bcrypt or similar)
const hashPassword = (password: string): string => {
  // This is a simple hash for demo purposes - use proper hashing in production
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString();
};

// Generate session token
const generateSessionToken = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      // Initialize default admin user if not exists
      await initializeDefaultAdmin();
      
      // Check for existing session
      await checkExistingSession();
    } catch (error) {
      console.error('Error initializing auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const initializeDefaultAdmin = async () => {
    try {
      const usersData = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      let users = usersData ? JSON.parse(usersData) : [];
      
      // Check if admin already exists
      const adminExists = users.find((u: any) => u.username === DEFAULT_ADMIN.username);
      
      if (!adminExists) {
        const hashedPassword = hashPassword(DEFAULT_ADMIN.password);
        const adminUser = {
          ...DEFAULT_ADMIN,
          password: hashedPassword
        };
        users.push(adminUser);
        await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        console.log('Default admin user created - Username: admin, Password: admin123');
      }
    } catch (error) {
      console.error('Error initializing default admin:', error);
    }
  };

  const checkExistingSession = async () => {
    try {
      const sessionToken = await AsyncStorage.getItem(SESSION_TOKEN_KEY);
      const currentUserData = await AsyncStorage.getItem(CURRENT_USER_KEY);
      
      if (sessionToken && currentUserData) {
        const userData = JSON.parse(currentUserData);
        // Validate session (in production, verify token with server)
        setUser({
          ...userData,
          createdAt: new Date(userData.createdAt)
        });
      }
    } catch (error) {
      console.error('Error checking existing session:', error);
      // Clear invalid session data
      await clearSession();
    }
  };

  const clearSession = async () => {
    try {
      await AsyncStorage.multiRemove([SESSION_TOKEN_KEY, CURRENT_USER_KEY]);
    } catch (error) {
      console.error('Error clearing session:', error);
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // Input validation
      if (!username.trim() || !password.trim()) {
        Alert.alert('Error', 'Por favor ingresa usuario y contraseña');
        return false;
      }

      // Get users from storage
      const usersData = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      const users = usersData ? JSON.parse(usersData) : [];
      
      // Find user and verify password
      const hashedPassword = hashPassword(password);
      const foundUser = users.find((u: any) => 
        u.username === username.trim() && u.password === hashedPassword
      );
      
      if (!foundUser) {
        Alert.alert('Error', 'Usuario o contraseña incorrectos');
        return false;
      }

      // Create session
      const sessionToken = generateSessionToken();
      const userSession = {
        id: foundUser.id,
        username: foundUser.username,
        nombre: foundUser.nombre,
        telefono: foundUser.telefono,
        role: foundUser.role,
        createdAt: foundUser.createdAt
      };

      // Save session
      await AsyncStorage.setItem(SESSION_TOKEN_KEY, sessionToken);
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userSession));
      
      setUser({
        ...userSession,
        createdAt: new Date(userSession.createdAt)
      });

      return true;
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Error al iniciar sesión');
      return false;
    }
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      // Input validation
      if (!userData.username.trim() || !userData.password.trim() || !userData.nombre.trim()) {
        Alert.alert('Error', 'Todos los campos obligatorios deben ser completados');
        return false;
      }

      if (userData.password.length < 6) {
        Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
        return false;
      }

      // Get existing users
      const usersData = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      const users = usersData ? JSON.parse(usersData) : [];
      
      // Check if username already exists
      const existingUser = users.find((u: any) => u.username === userData.username.trim());
      if (existingUser) {
        Alert.alert('Error', 'El nombre de usuario ya existe');
        return false;
      }

      // Create new user
      const hashedPassword = hashPassword(userData.password);
      const newUser = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        username: userData.username.trim(),
        password: hashedPassword,
        nombre: userData.nombre.trim(),
        telefono: userData.telefono?.trim(),
        role: userData.role || 'client',
        createdAt: new Date()
      };

      // Save user
      users.push(newUser);
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

      Alert.alert('Éxito', 'Usuario registrado correctamente');
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'Error al registrar usuario');
      return false;
    }
  };

  const logout = async () => {
    try {
      await clearSession();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (userData: Partial<User>) => {
    try {
      if (!user) return;

      // Get users from storage
      const usersData = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      const users = usersData ? JSON.parse(usersData) : [];
      
      // Update user in storage
      const updatedUsers = users.map((u: any) => 
        u.id === user.id ? { ...u, ...userData } : u
      );
      
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
      
      // Update current session
      const updatedUser = { ...user, ...userData };
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
      
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Error al actualizar perfil');
    }
  };

  if (isLoading) {
    return null; // Or loading component
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      isClient: user?.role === 'client',
      login,
      register,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};