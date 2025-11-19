import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { useAuth, AuthContext } from './AuthContext';

export type OrderStatus = 'recibido' | 'preparando' | 'listo' | 'en_camino' | 'entregado' | 'cancelado';

export interface Order {
  id: string;
  clienteNombre: string;
  clienteTelefono: string;
  items: Array<{
    nombre: string;
    cantidad: number;
    precio: number;
    extras: Array<{ nombre: string; precio: number }>;
    instrucciones?: string;
  }>;
  total: number;
  estado: OrderStatus;
  tipoServicio: 'retiro' | 'despacho';
  direccion?: string;
  fechaCreacion: Date;
  fechaActualizacion: Date;
  notas?: string;
}

interface OrderContextType {
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'fechaCreacion' | 'fechaActualizacion'>) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus, notas?: string) => void;
  getOrderById: (orderId: string) => Order | undefined;
  getOrdersByPhone: (phone: string) => Order[];
  deleteOrder: (orderId: string) => void;
  getOrderStatusText: (status: OrderStatus) => string;
  getOrderStatusColor: (status: OrderStatus) => string;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Get auth context for user filtering
  const authContext = useContext(AuthContext);

  // Cargar pedidos desde AsyncStorage al iniciar
  useEffect(() => {
    loadOrders();
  }, []);

  // Guardar pedidos en AsyncStorage cuando cambien
  useEffect(() => {
    saveOrders();
  }, [orders]);

  const loadOrders = async () => {
    try {
      const savedOrders = await AsyncStorage.getItem('orders');
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders).map((order: any) => ({
          ...order,
          fechaCreacion: new Date(order.fechaCreacion),
          fechaActualizacion: new Date(order.fechaActualizacion),
        }));
        setOrders(parsedOrders);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const saveOrders = async () => {
    try {
      await AsyncStorage.setItem('orders', JSON.stringify(orders));
    } catch (error) {
      console.error('Error saving orders:', error);
    }
  };

  const addOrder = (newOrder: Omit<Order, 'id' | 'fechaCreacion' | 'fechaActualizacion'>): string => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const order: Order = {
      ...newOrder,
      id,
      estado: 'recibido',
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    };
    setOrders(prev => [order, ...prev]);
    return id;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, notas?: string) => {
    setOrders(prev => 
      prev.map(order => {
        if (order.id === orderId) {
          const updatedOrder = {
            ...order,
            estado: status,
            fechaActualizacion: new Date(),
            notas: notas || order.notas,
          };
          
          return updatedOrder;
        }
        return order;
      })
    );
  };


  const getOrderById = (orderId: string): Order | undefined => {
    return orders.find(order => order.id === orderId);
  };

  const getOrdersByPhone = (phone: string): Order[] => {
    // Filter orders by phone number
    const filteredOrders = orders.filter(order => order.clienteTelefono === phone);
    
    // Additional security: if user is client, only return their orders
    if (authContext && authContext.isClient && authContext.user?.telefono) {
      return filteredOrders.filter(order => order.clienteTelefono === authContext.user.telefono);
    }
    
    return filteredOrders;
  };
  
  const getFilteredOrders = (): Order[] => {
    // If user is admin, return all orders
    if (authContext && authContext.isAdmin) {
      return orders;
    }
    
    // If user is client, return only their orders
    if (authContext && authContext.isClient && authContext.user?.telefono) {
      return orders.filter(order => order.clienteTelefono === authContext.user.telefono);
    }
    
    // If no user context, return empty array
    return [];
  };

  const deleteOrder = (orderId: string) => {
    // Only admins can delete orders
    if (authContext && !authContext.isAdmin) {
      return;
    }
    
    setOrders(prev => prev.filter(order => order.id !== orderId));
  };

  const getOrderStatusText = (status: OrderStatus): string => {
    switch (status) {
      case 'recibido':
        return 'Pedido Recibido';
      case 'preparando':
        return 'Preparando';
      case 'listo':
        return 'Listo';
      case 'en_camino':
        return 'En Camino';
      case 'entregado':
        return 'Entregado';
      case 'cancelado':
        return 'Cancelado';
      default:
        return 'Desconocido';
    }
  };

  const getOrderStatusColor = (status: OrderStatus): string => {
    switch (status) {
      case 'recibido':
        return '#3B82F6'; // Azul
      case 'preparando':
        return '#F59E0B'; // Amarillo
      case 'listo':
        return '#10B981'; // Verde
      case 'en_camino':
        return '#8B5CF6'; // Púrpura
      case 'entregado':
        return '#6B7280'; // Gris
      case 'cancelado':
        return '#DC2626'; // Rojo
      default:
        return '#6B7280';
    }
  };

  return (
    <OrderContext.Provider value={{
      orders: getFilteredOrders(),
      addOrder,
      updateOrderStatus,
      getOrderById,
      getOrdersByPhone,
      deleteOrder,
      getOrderStatusText,
      getOrderStatusColor
    }}>
      {children}
    </OrderContext.Provider>
  );
};