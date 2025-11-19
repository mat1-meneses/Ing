import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Shield, AlertTriangle } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  requireClient?: boolean;
  fallbackMessage?: string;
}

export default function ProtectedRoute({ 
  children, 
  requireAdmin = false, 
  requireClient = false,
  fallbackMessage 
}: ProtectedRouteProps) {
  const { user, isAdmin, isClient, logout } = useAuth();

  // Check if user meets requirements
  const hasAccess = () => {
    if (!user) return false;
    if (requireAdmin && !isAdmin) return false;
    if (requireClient && !isClient) return false;
    return true;
  };

  if (!hasAccess()) {
    const getErrorMessage = () => {
      if (!user) return 'Debes iniciar sesión para acceder a esta función';
      if (requireAdmin && !isAdmin) return 'Esta función está disponible solo para administradores';
      if (requireClient && !isClient) return 'Esta función está disponible solo para clientes';
      return fallbackMessage || 'No tienes permisos para acceder a esta función';
    };

    const getErrorIcon = () => {
      if (requireAdmin && !isAdmin) return <Shield size={48} color="#DC2626" />;
      return <AlertTriangle size={48} color="#F59E0B" />;
    };

    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          {getErrorIcon()}
          <Text style={styles.errorTitle}>Acceso Restringido</Text>
          <Text style={styles.errorMessage}>{getErrorMessage()}</Text>
          
          {user && (
            <View style={styles.userInfo}>
              <Text style={styles.userInfoText}>
                Usuario actual: {user.nombre} ({user.role === 'admin' ? 'Administrador' : 'Cliente'})
              </Text>
            </View>
          )}
          
          {!user && (
            <TouchableOpacity style={styles.loginButton} onPress={() => logout()}>
              <Text style={styles.loginButtonText}>Ir a Iniciar Sesión</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  userInfo: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  userInfoText: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});