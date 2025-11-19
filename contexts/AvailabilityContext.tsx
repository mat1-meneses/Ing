import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import { useAuth, AuthContext } from './AuthContext';

export type ServiceType = 'retiro' | 'despacho' | 'ambos';

interface AvailabilityContextType {
  disponible: boolean;
  setDisponible: (disponible: boolean) => void;
  tipoServicio: ServiceType;
  setTipoServicio: (tipo: ServiceType) => void;
  requestNotificationPermissions: () => Promise<boolean>;
  scheduleAvailabilityNotification: () => Promise<void>;
  getServiceText: () => string;
}

const AvailabilityContext = createContext<AvailabilityContextType | undefined>(undefined);

export const useAvailability = () => {
  const context = useContext(AvailabilityContext);
  if (!context) {
    throw new Error('useAvailability must be used within an AvailabilityProvider');
  }
  return context;
};

// Configurar el comportamiento de las notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const AvailabilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [disponible, setDisponibleState] = useState(true);
  const [tipoServicio, setTipoServicioState] = useState<ServiceType>('ambos');
  
  // Get auth context to check permissions
  const authContext = useContext(AuthContext);

  // Cargar estado desde AsyncStorage al iniciar
  useEffect(() => {
    loadAvailabilityState();
    loadServiceType();
  }, []);

  // Guardar estado en AsyncStorage cuando cambie
  useEffect(() => {
    saveAvailabilityState();
  }, [disponible]);

  // Guardar tipo de servicio en AsyncStorage cuando cambie
  useEffect(() => {
    saveServiceType();
  }, [tipoServicio]);

  const loadAvailabilityState = async () => {
    try {
      const savedState = await AsyncStorage.getItem('businessAvailable');
      if (savedState !== null) {
        setDisponibleState(JSON.parse(savedState));
      }
    } catch (error) {
      console.error('Error loading availability state:', error);
    }
  };

  const loadServiceType = async () => {
    try {
      const savedType = await AsyncStorage.getItem('serviceType');
      if (savedType !== null) {
        setTipoServicioState(savedType as ServiceType);
      }
    } catch (error) {
      console.error('Error loading service type:', error);
    }
  };

  const saveAvailabilityState = async () => {
    try {
      await AsyncStorage.setItem('businessAvailable', JSON.stringify(disponible));
    } catch (error) {
      console.error('Error saving availability state:', error);
    }
  };

  const saveServiceType = async () => {
    try {
      await AsyncStorage.setItem('serviceType', tipoServicio);
    } catch (error) {
      console.error('Error saving service type:', error);
    }
  };

  const requestNotificationPermissions = async (): Promise<boolean> => {
    if (Platform.OS === 'web') {
      return false; // Las notificaciones no están disponibles en web
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  };

  const scheduleAvailabilityNotification = async () => {
    if (Platform.OS === 'web') {
      return; // No programar notificaciones en web
    }

    try {
      const hasPermission = await requestNotificationPermissions();
      if (!hasPermission) {
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🌭 Perros Calientes Alejandra',
          body: `¡Ya estamos disponibles para ${getServiceText().toLowerCase()}! Haz tu orden ahora.`,
          sound: true,
        },
        trigger: null, // Enviar inmediatamente
      });
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  const getServiceText = (): string => {
    switch (tipoServicio) {
      case 'retiro':
        return 'Retiro en local';
      case 'despacho':
        return 'Despacho a domicilio';
      case 'ambos':
        return 'Retiro y despacho';
      default:
        return 'Servicio';
    }
  };

  const setDisponible = async (newState: boolean) => {
    // Check if user is admin before allowing changes
    if (authContext && !authContext.isAdmin) {
      Alert.alert(
        'Acceso Denegado',
        'Solo los administradores pueden cambiar el estado de disponibilidad del negocio.',
        [{ text: 'Entendido', style: 'default' }]
      );
      return;
    }
    
    const wasUnavailable = !disponible;
    setDisponibleState(newState);
    
    // Si cambia de no disponible a disponible, enviar notificación
    if (wasUnavailable && newState) {
      await scheduleAvailabilityNotification();
    }
  };

  const setTipoServicio = (tipo: ServiceType) => {
    // Check if user is admin before allowing changes
    if (authContext && !authContext.isAdmin) {
      Alert.alert(
        'Acceso Denegado',
        'Solo los administradores pueden cambiar el tipo de servicio.',
        [{ text: 'Entendido', style: 'default' }]
      );
      return;
    }
    
    setTipoServicioState(tipo);
  };

  return (
    <AvailabilityContext.Provider value={{
      disponible,
      setDisponible,
      tipoServicio,
      setTipoServicio,
      getServiceText
    }}>
      {children}
    </AvailabilityContext.Provider>
  );
};