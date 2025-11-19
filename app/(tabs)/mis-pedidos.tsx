import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput
} from 'react-native';
import { Search, Clock, CheckCircle, Truck, Package, XCircle, ShoppingBag } from 'lucide-react-native';
import { useOrders, Order } from '@/contexts/OrderContext';
import { useAuth } from '@/contexts/AuthContext';

export default function MisPedidosScreen() {
  const { getOrdersByPhone, getOrderStatusText, getOrderStatusColor } = useOrders();
  const { user } = useAuth();
  const [searchPhone, setSearchPhone] = useState(user?.telefono || '');
  const [searchResults, setSearchResults] = useState<Order[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    const phone = searchPhone.trim() || user?.telefono || '';
    if (!phone) {
      return;
    }
    
    const orders = getOrdersByPhone(phone);
    setSearchResults(orders);
    setHasSearched(true);
  };

  // Auto-buscar si el usuario tiene teléfono registrado
  React.useEffect(() => {
    if (user?.telefono && !hasSearched) {
      setSearchPhone(user.telefono);
      const orders = getOrdersByPhone(user.telefono);
      setSearchResults(orders);
      setHasSearched(true);
    }
  }, [user?.telefono, hasSearched]);

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString('es-CO')}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'recibido':
        return <Package size={20} color={getOrderStatusColor(status as any)} />;
      case 'preparando':
        return <Clock size={20} color={getOrderStatusColor(status as any)} />;
      case 'listo':
        return <CheckCircle size={20} color={getOrderStatusColor(status as any)} />;
      case 'en_camino':
        return <Truck size={20} color={getOrderStatusColor(status as any)} />;
      case 'entregado':
        return <CheckCircle size={20} color={getOrderStatusColor(status as any)} />;
      case 'cancelado':
        return <XCircle size={20} color={getOrderStatusColor(status as any)} />;
      default:
        return <Clock size={20} color="#6B7280" />;
    }
  };

  const renderOrder = (order: Order) => (
    <View key={order.id} style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Pedido #{order.id.slice(-6)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getOrderStatusColor(order.estado) + '20' }]}>
          {getStatusIcon(order.estado)}
          <Text style={[styles.statusText, { color: getOrderStatusColor(order.estado) }]}>
            {getOrderStatusText(order.estado)}
          </Text>
        </View>
      </View>

      <View style={styles.orderInfo}>
        <Text style={styles.orderDate}>{formatDate(order.fechaCreacion)}</Text>
        <Text style={styles.serviceType}>
          {order.tipoServicio === 'retiro' ? '📍 Retiro en local' : '🚚 Despacho a domicilio'}
        </Text>
      </View>

      <View style={styles.itemsList}>
        <Text style={styles.itemsTitle}>Productos:</Text>
        {order.items.map((item, index) => (
          <Text key={index} style={styles.itemText}>
            • {item.cantidad}x {item.nombre}
            {item.extras.length > 0 && (
              <Text style={styles.extrasText}>
                {' '}(+{item.extras.map(e => e.nombre).join(', ')})
              </Text>
            )}
          </Text>
        ))}
      </View>

      {order.direccion && (
        <View style={styles.addressContainer}>
          <Text style={styles.addressLabel}>Dirección:</Text>
          <Text style={styles.addressText}>{order.direccion}</Text>
        </View>
      )}

      {order.notas && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Notas:</Text>
          <Text style={styles.notesText}>{order.notas}</Text>
        </View>
      )}

      <View style={styles.orderFooter}>
        <Text style={styles.totalText}>Total: {formatPrice(order.total)}</Text>
        <Text style={styles.updateTime}>
          Actualizado: {formatDate(order.fechaActualizacion)}
        </Text>
      </View>
    </View>
  );

  const pedidosActivos = searchResults.filter(p => 
    p.estado === 'recibido' || p.estado === 'preparando' || p.estado === 'listo' || p.estado === 'en_camino'
  );
  const pedidosHistorial = searchResults.filter(p => p.estado === 'entregado' || p.estado === 'cancelado');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Pedidos</Text>
        <Text style={styles.subtitle}>Consulta el estado de tus órdenes</Text>
      </View>

      {!user?.telefono && (
        <View style={styles.searchContainer}>
          <Text style={styles.searchLabel}>Ingresa tu número de teléfono:</Text>
          <View style={styles.searchInputContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="+56912345678"
              value={searchPhone}
              onChangeText={setSearchPhone}
              keyboardType="phone-pad"
            />
            <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
              <Search size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {hasSearched && (
          <>
            {searchResults.length > 0 ? (
              <>
                {pedidosActivos.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Pedidos Activos</Text>
                    {pedidosActivos.map(renderOrder)}
                  </View>
                )}

                {pedidosHistorial.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Historial</Text>
                    {pedidosHistorial.map(renderOrder)}
                  </View>
                )}
              </>
            ) : (
              <View style={styles.noResultsContainer}>
                <ShoppingBag size={64} color="#D1D5DB" />
                <Text style={styles.noResultsTitle}>No tienes pedidos</Text>
                <Text style={styles.noResultsSubtitle}>
                  Cuando hagas tu primer pedido aparecerá aquí
                </Text>
              </View>
            )}
          </>
        )}

        {!hasSearched && !user?.telefono && (
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>¿Cómo consultar tus pedidos?</Text>
            <Text style={styles.instructionsText}>
              1. Ingresa el número de teléfono que usaste para hacer el pedido
            </Text>
            <Text style={styles.instructionsText}>
              2. Presiona el botón de búsqueda
            </Text>
            <Text style={styles.instructionsText}>
              3. Verás todos tus pedidos y su estado actual
            </Text>
            
            <View style={styles.statusLegend}>
              <Text style={styles.legendTitle}>Estados del pedido:</Text>
              <View style={styles.legendItem}>
                <Package size={16} color="#3B82F6" />
                <Text style={styles.legendText}>Pedido Recibido - Hemos recibido tu orden</Text>
              </View>
              <View style={styles.legendItem}>
                <Clock size={16} color="#F59E0B" />
                <Text style={styles.legendText}>Preparando - Estamos cocinando tu pedido</Text>
              </View>
              <View style={styles.legendItem}>
                <CheckCircle size={16} color="#10B981" />
                <Text style={styles.legendText}>Listo - Tu pedido está terminado</Text>
              </View>
              <View style={styles.legendItem}>
                <Truck size={16} color="#8B5CF6" />
                <Text style={styles.legendText}>En Camino - Salió para entrega</Text>
              </View>
              <View style={styles.legendItem}>
                <CheckCircle size={16} color="#6B7280" />
                <Text style={styles.legendText}>Entregado - Pedido completado</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  searchContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderInfo: {
    marginBottom: 12,
  },
  orderDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  serviceType: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '500',
  },
  itemsList: {
    marginBottom: 12,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 6,
  },
  itemText: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 2,
  },
  extrasText: {
    color: '#6B7280',
    fontStyle: 'italic',
  },
  addressContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#4B5563',
  },
  notesContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  updateTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  noResultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  instructionsContainer: {
    padding: 20,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  instructionsText: {
    fontSize: 16,
    color: '#4B5563',
    marginBottom: 12,
    lineHeight: 22,
  },
  statusLegend: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#4B5563',
    flex: 1,
  },
});