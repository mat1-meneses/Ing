import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Clock, CircleCheck as CheckCircle, Circle as XCircle, User, Package, Truck } from 'lucide-react-native';
import { useOrders, OrderStatus } from '@/contexts/OrderContext';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function PedidosScreen() {
  const { orders, updateOrderStatus, getOrderStatusText, getOrderStatusColor } = useOrders();

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString('es-CO')}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusInfo = (estado: OrderStatus) => {
    const color = getOrderStatusColor(estado);
    switch (estado) {
      case 'recibido':
        return {
          icon: <Package size={20} color={color} />,
          text: getOrderStatusText(estado),
          color,
          bgColor: color + '20'
        };
      case 'preparando':
        return {
          icon: <Clock size={20} color={color} />,
          text: getOrderStatusText(estado),
          color,
          bgColor: color + '20'
        };
      case 'listo':
        return {
          icon: <CheckCircle size={20} color={color} />,
          text: getOrderStatusText(estado),
          color,
          bgColor: color + '20'
        };
      case 'en_camino':
        return {
          icon: <Truck size={20} color={color} />,
          text: getOrderStatusText(estado),
          color,
          bgColor: color + '20'
        };
      case 'entregado':
        return {
          icon: <CheckCircle size={20} color={color} />,
          text: getOrderStatusText(estado),
          color,
          bgColor: color + '20'
        };
      case 'cancelado':
        return {
          icon: <XCircle size={20} color={color} />,
          text: getOrderStatusText(estado),
          color,
          bgColor: color + '20'
        };
      default:
        return {
          icon: <Clock size={20} color="#6B7280" />,
          text: 'Desconocido',
          color: '#6B7280',
          bgColor: '#F3F4F620'
        };
    }
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    switch (currentStatus) {
      case 'recibido':
        return 'preparando';
      case 'preparando':
        return 'listo';
      case 'listo':
        return 'en_camino';
      case 'en_camino':
        return 'entregado';
      default:
        return null;
    }
  };

  const getNextStatusText = (currentStatus: OrderStatus): string => {
    const nextStatus = getNextStatus(currentStatus);
    if (!nextStatus) return '';
    
    switch (nextStatus) {
      case 'preparando':
        return 'Iniciar Preparación';
      case 'listo':
        return 'Marcar Listo';
      case 'en_camino':
        return 'Enviar';
      case 'entregado':
        return 'Entregar';
      default:
        return '';
    }
  };

  const handleStatusUpdate = (orderId: string, currentStatus: OrderStatus) => {
    const nextStatus = getNextStatus(currentStatus);
    if (nextStatus) {
      updateOrderStatus(orderId, nextStatus);
    }
  };

  const renderPedido = (order: any) => {
    const statusInfo = getStatusInfo(order.estado);
    const nextStatus = getNextStatus(order.estado);
    
    return (
      <View key={order.id} style={styles.pedidoCard}>
        <View style={styles.pedidoHeader}>
          <View style={styles.clienteInfo}>
            <User size={16} color="#6B7280" />
            <Text style={styles.clienteNombre}>{order.clienteNombre}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.bgColor }]}>
            {statusInfo.icon}
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
              {statusInfo.text}
            </Text>
          </View>
        </View>

        <View style={styles.pedidoInfo}>
          <Text style={styles.horaText}>{formatDate(order.fechaCreacion)}</Text>
          <Text style={styles.pedidoId}>Pedido #{order.id.slice(-6)}</Text>
        </View>

        <View style={styles.serviceTypeContainer}>
          <Text style={styles.serviceTypeText}>
            {order.tipoServicio === 'retiro' ? '📍 Retiro en local' : '🚚 Despacho a domicilio'}
          </Text>
        </View>

        <View style={styles.itemsList}>
          {order.items.map((item: any, index: number) => (
            <Text key={index} style={styles.itemText}>
              • {item.cantidad}x {item.nombre}
              {item.extras.length > 0 && (
                <Text style={styles.extrasText}>
                  {' '}(+{item.extras.map((e: any) => e.nombre).join(', ')})
                </Text>
              )}
            </Text>
          ))}
        </View>

        {order.direccion && (
          <View style={styles.addressContainer}>
            <Text style={styles.addressText}>📍 {order.direccion}</Text>
          </View>
        )}

        {order.notas && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesText}>💬 {order.notas}</Text>
          </View>
        )}

        <View style={styles.pedidoFooter}>
          <Text style={styles.totalText}>Total: {formatPrice(order.total)}</Text>
          {nextStatus && (
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleStatusUpdate(order.id, order.estado)}
            >
              <Text style={styles.actionButtonText}>{getNextStatusText(order.estado)}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const pedidosActivos = orders.filter(p => 
    p.estado === 'recibido' || p.estado === 'preparando' || p.estado === 'listo' || p.estado === 'en_camino'
  );
  const pedidosHistorial = orders.filter(p => p.estado === 'entregado' || p.estado === 'cancelado');

  const totalHoy = orders.filter(order => {
    const today = new Date();
    const orderDate = order.fechaCreacion;
    return new Date(orderDate).toDateString() === today.toDateString();
  }).length;

  const ventasHoy = orders
    .filter(order => {
      const today = new Date();
      const orderDate = order.fechaCreacion;
      return new Date(orderDate).toDateString() === today.toDateString() && order.estado === 'entregado';
    })
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <ProtectedRoute requireAdmin={true}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Pedidos</Text>
          <Text style={styles.subtitle}>Gestiona los pedidos del día</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {pedidosActivos.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Pedidos Activos</Text>
              {pedidosActivos.map(renderPedido)}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Historial</Text>
            {pedidosHistorial.map(renderPedido)}
          </View>

          {/* Stats Summary */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{totalHoy}</Text>
              <Text style={styles.statLabel}>Total Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{pedidosActivos.length}</Text>
              <Text style={styles.statLabel}>En Preparación</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{formatPrice(ventasHoy)}</Text>
              <Text style={styles.statLabel}>Ventas Hoy</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ProtectedRoute>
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
  pedidoCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pedidoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clienteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clienteNombre: {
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
  pedidoInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  horaText: {
    fontSize: 14,
    color: '#6B7280',
  },
  pedidoId: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  itemsList: {
    marginBottom: 12,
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
  serviceTypeContainer: {
    marginBottom: 12,
  },
  serviceTypeText: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '500',
  },
  addressContainer: {
    marginBottom: 8,
  },
  addressText: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
  },
  notesContainer: {
    marginBottom: 12,
  },
  notesText: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
  },
  pedidoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  actionButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});