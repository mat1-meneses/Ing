import { useState } from 'react';
import { router } from 'expo-router';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Modal, ScrollView } from 'react-native';
import { CircleCheck as CheckCircle, Circle as XCircle, Clock, Settings, Truck, Store } from 'lucide-react-native';
import { useAvailability, ServiceType } from '@/contexts/AvailabilityContext';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function InicioScreen() {
  const { disponible, setDisponible, tipoServicio, setTipoServicio, getServiceText } = useAvailability();
  const { isAdmin } = useAuth();
  const [showServiceModal, setShowServiceModal] = useState(false);

  const toggleDisponibilidad = () => {
    setDisponible(!disponible);
  };

  const handleServiceTypeChange = (tipo: ServiceType) => {
    setTipoServicio(tipo);
    setShowServiceModal(false);
  };

  const getStatusIcon = () => {
    if (disponible) {
      return <CheckCircle size={32} color="#FFFFFF" />;
    }
    return <XCircle size={32} color="#FFFFFF" />;
  };

  const getStatusText = () => {
    if (disponible) {
      return `Estamos listos para ${getServiceText().toLowerCase()}`;
    }
    return "En este momento no recibimos pedidos";
  };

  const getButtonStyle = () => {
    return [
      styles.statusButton,
      disponible ? styles.disponibleButton : styles.noDisponibleButton
    ];
  };

  const getServiceIcon = () => {
    switch (tipoServicio) {
      case 'retiro':
        return <Store size={16} color="#FF6B35" />;
      case 'despacho':
        return <Truck size={16} color="#FF6B35" />;
      case 'ambos':
        return <Settings size={16} color="#FF6B35" />;
      default:
        return <Settings size={16} color="#FF6B35" />;
    }
  };

  // Si no es admin, mostrar vista de cliente
  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.businessName}>Perros Calientes</Text>
            <Text style={styles.businessName}>Alejandra</Text>
            <View style={styles.timeContainer}>
              <Clock size={16} color="#9CA3AF" />
            </View>
          </View>

          {/* Status Section */}
          <View style={styles.statusSection}>
            <View style={[
              styles.statusDisplay,
              disponible ? styles.disponibleDisplay : styles.noDisponibleDisplay
            ]}>
              <View style={styles.statusContent}>
                {disponible ? (
                  <CheckCircle size={32} color="#FFFFFF" />
                ) : (
                  <XCircle size={32} color="#FFFFFF" />
                )}
                <Text style={styles.statusDisplayText}>
                  {disponible ? 'Disponible' : 'No Disponible'}
                </Text>
                <Text style={styles.statusDisplaySubtext}>
                  {disponible ? getServiceText() : 'Cerrado temporalmente'}
                </Text>
              </View>
            </View>

            <Text style={styles.statusDescription}>
              {disponible 
                ? `Estamos listos para ${getServiceText().toLowerCase()}`
                : "En este momento no recibimos pedidos"
              }
            </Text>
          </View>

          {/* Info Cards */}
          <View style={styles.infoSection}>
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>Estado del Negocio</Text>
              <Text style={styles.infoCardValue}>
                {disponible ? '🟢 Abierto' : '🔴 Cerrado'}
              </Text>
            </View>
            
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>Modalidad</Text>
              <Text style={styles.infoCardValue}>{getServiceText()}</Text>
            </View>
          </View>

          {/* Welcome Message */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>¡Bienvenido!</Text>
            <Text style={styles.welcomeText}>
              Explora nuestro delicioso menú y haz tu pedido fácilmente por WhatsApp.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Vista de administrador
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.businessName}>Perros Calientes</Text>
          <Text style={styles.businessName}>Alejandra</Text>
          <View style={styles.timeContainer}>
            <Clock size={16} color="#9CA3AF" />
          </View>
        </View>

        {/* Status Section */}
        <View style={styles.statusSection}>
          <ProtectedRoute requireAdmin={true}>
            <TouchableOpacity
              style={getButtonStyle()}
              onPress={toggleDisponibilidad}
              activeOpacity={0.8}
            >
              <View style={styles.buttonContent}>
                {getStatusIcon()}
                <Text style={styles.statusButtonText}>
                  {disponible ? 'Disponible' : 'No Disponible'}
                </Text>
                <Text style={styles.statusButtonSubtext}>
                  Toca para cambiar
                </Text>
              </View>
            </TouchableOpacity>
          </ProtectedRoute>

          <Text style={styles.statusDescription}>
            {getStatusText()}
          </Text>

          {/* Service Type Selector */}
          <ProtectedRoute requireAdmin={true}>
            <TouchableOpacity 
              style={styles.serviceTypeButton}
              onPress={() => setShowServiceModal(true)}
            >
              {getServiceIcon()}
              <Text style={styles.serviceTypeText}>{getServiceText()}</Text>
              <Text style={styles.serviceTypeSubtext}>Toca para cambiar</Text>
            </TouchableOpacity>
          </ProtectedRoute>
        </View>

        {/* Info Cards */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Estado del Negocio</Text>
            <Text style={styles.infoCardValue}>
              {disponible ? '🟢 Abierto' : '🔴 Cerrado'}
            </Text>
          </View>
          
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Pedidos de Hoy</Text>
            <Text style={styles.infoCardValue}>12</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.quickActionsTitle}>Acciones Rápidas</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/menu')}
            >
              <Text style={styles.actionButtonText}>Ver Menú</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/pedidos')}
            >
              <Text style={styles.actionButtonText}>Pedidos Activos</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Service Type Modal */}
      <Modal
        visible={showServiceModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowServiceModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Tipo de Servicio</Text>
            <TouchableOpacity 
              onPress={() => setShowServiceModal(false)}
              style={styles.modalCloseButton}
            >
              <Text style={styles.modalCloseText}>Cerrar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <TouchableOpacity
              style={[
                styles.serviceOption,
                tipoServicio === 'retiro' && styles.serviceOptionSelected
              ]}
              onPress={() => handleServiceTypeChange('retiro')}
            >
              <Store size={24} color={tipoServicio === 'retiro' ? '#FFFFFF' : '#FF6B35'} />
              <View style={styles.serviceOptionText}>
                <Text style={[
                  styles.serviceOptionTitle,
                  tipoServicio === 'retiro' && styles.serviceOptionTitleSelected
                ]}>
                  Solo Retiro en Local
                </Text>
                <Text style={[
                  styles.serviceOptionDescription,
                  tipoServicio === 'retiro' && styles.serviceOptionDescriptionSelected
                ]}>
                  Los clientes deben recoger sus pedidos en el local
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.serviceOption,
                tipoServicio === 'despacho' && styles.serviceOptionSelected
              ]}
              onPress={() => handleServiceTypeChange('despacho')}
            >
              <Truck size={24} color={tipoServicio === 'despacho' ? '#FFFFFF' : '#FF6B35'} />
              <View style={styles.serviceOptionText}>
                <Text style={[
                  styles.serviceOptionTitle,
                  tipoServicio === 'despacho' && styles.serviceOptionTitleSelected
                ]}>
                  Solo Despacho a Domicilio
                </Text>
                <Text style={[
                  styles.serviceOptionDescription,
                  tipoServicio === 'despacho' && styles.serviceOptionDescriptionSelected
                ]}>
                  Entregamos los pedidos en la dirección del cliente
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.serviceOption,
                tipoServicio === 'ambos' && styles.serviceOptionSelected
              ]}
              onPress={() => handleServiceTypeChange('ambos')}
            >
              <Settings size={24} color={tipoServicio === 'ambos' ? '#FFFFFF' : '#FF6B35'} />
              <View style={styles.serviceOptionText}>
                <Text style={[
                  styles.serviceOptionTitle,
                  tipoServicio === 'ambos' && styles.serviceOptionTitleSelected
                ]}>
                  Retiro y Despacho
                </Text>
                <Text style={[
                  styles.serviceOptionDescription,
                  tipoServicio === 'ambos' && styles.serviceOptionDescriptionSelected
                ]}>
                  Disponible tanto para retiro como para despacho
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    paddingTop: 20,
  },
  businessName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    lineHeight: 36,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  statusSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  statusButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  disponibleButton: {
    backgroundColor: '#10B981',
  },
  noDisponibleButton: {
    backgroundColor: '#DC2626',
  },
  buttonContent: {
    alignItems: 'center',
    gap: 8,
  },
  statusButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusButtonSubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
  },
  statusDescription: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 22,
  },
  statusDisplay: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  disponibleDisplay: {
    backgroundColor: '#10B981',
  },
  noDisponibleDisplay: {
    backgroundColor: '#DC2626',
  },
  statusContent: {
    alignItems: 'center',
    gap: 8,
  },
  statusDisplayText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusDisplaySubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'center',
  },
  infoSection: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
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
  infoCardTitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
    textAlign: 'center',
  },
  infoCardValue: {
    fontSize: 18,
    color: '#1F2937',
    fontWeight: 'bold',
  },
  quickActions: {
    marginTop: 'auto',
  },
  quickActionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FF6B35',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  serviceTypeButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 4,
  },
  serviceTypeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  serviceTypeSubtext: {
    fontSize: 12,
    color: '#6B7280',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalCloseButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  modalCloseText: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  serviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceOptionSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  serviceOptionText: {
    flex: 1,
    marginLeft: 16,
  },
  serviceOptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  serviceOptionTitleSelected: {
    color: '#FFFFFF',
  },
  serviceOptionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 18,
  },
  serviceOptionDescriptionSelected: {
    color: '#FFFFFF',
    opacity: 0.9,
  },
  welcomeSection: {
    marginTop: 'auto',
    alignItems: 'center',
    padding: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
});