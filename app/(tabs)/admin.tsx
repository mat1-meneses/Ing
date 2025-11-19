import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert
} from 'react-native';
import { Plus, Edit3, Trash2, Eye, EyeOff, Settings } from 'lucide-react-native';
import { useMenu } from '@/contexts/MenuContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import MenuItemModal from '@/components/MenuItemModal';

export default function AdminScreen() {
  const { menuItems, deleteMenuItem, toggleItemAvailability, getAllCategories } = useMenu();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString('es-CO')}`;
  };

  const handleAddProduct = () => {
    setSelectedItem(null);
    setIsEditing(false);
    setModalVisible(true);
  };

  const handleEditProduct = (item: any) => {
    setSelectedItem(item);
    setIsEditing(true);
    setModalVisible(true);
  };

  const handleDeleteProduct = (item: any) => {
    Alert.alert(
      'Eliminar Producto',
      `¿Estás seguro de que quieres eliminar "${item.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive', 
          onPress: () => {
            deleteMenuItem(item.id);
            Alert.alert('Éxito', `"${item.nombre}" ha sido eliminado correctamente`);
          }
        }
      ]
    );
  };

  const handleToggleAvailability = (item: any) => {
    toggleItemAvailability(item.id);
    const newStatus = !item.disponible;
    Alert.alert(
      'Estado actualizado',
      `"${item.nombre}" ahora está ${newStatus ? 'disponible' : 'no disponible'}`
    );
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedItem(null);
    setIsEditing(false);
  };

  const renderMenuItem = (item: any) => (
    <View key={item.id} style={styles.menuItem}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.nombre}</Text>
          <Text style={styles.itemCategory}>{item.categoria}</Text>
        </View>
        <View style={styles.itemActions}>
          <TouchableOpacity
            style={[
              styles.availabilityButton,
              item.disponible ? styles.availableButton : styles.unavailableButton
            ]}
            onPress={() => handleToggleAvailability(item)}
          >
            {item.disponible ? (
              <Eye size={16} color="#FFFFFF" />
            ) : (
              <EyeOff size={16} color="#FFFFFF" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleEditProduct(item)}
          >
            <Edit3 size={16} color="#FF6B35" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteProduct(item)}
          >
            <Trash2 size={16} color="#DC2626" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.itemDescription}>{item.descripcion}</Text>
      <View style={styles.itemFooter}>
        <Text style={styles.itemPrice}>{formatPrice(item.precio)}</Text>
        <Text style={[
          styles.availabilityText,
          item.disponible ? styles.availableText : styles.unavailableText
        ]}>
          {item.disponible ? 'Disponible' : 'No disponible'}
        </Text>
      </View>
    </View>
  );

  const categories = getAllCategories().filter(cat => cat !== 'Todos');

  return (
    <ProtectedRoute requireAdmin={true}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.title}>Administrar Menú</Text>
              <Text style={styles.subtitle}>Gestiona tus productos</Text>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={handleAddProduct}>
              <Plus size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Estadísticas */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{menuItems.length}</Text>
              <Text style={styles.statLabel}>Total Productos</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {menuItems.filter(item => item.disponible).length}
              </Text>
              <Text style={styles.statLabel}>Disponibles</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{categories.length}</Text>
              <Text style={styles.statLabel}>Categorías</Text>
            </View>
          </View>

          {/* Lista de productos por categoría */}
          {categories.map((categoria) => {
            const items = menuItems.filter(item => item.categoria === categoria);
            if (items.length === 0) return null;
            
            return (
              <View key={categoria} style={styles.categorySection}>
                <Text style={styles.categoryTitle}>{categoria}</Text>
                {items.map(renderMenuItem)}
              </View>
            );
          })}

          {menuItems.length === 0 && (
            <View style={styles.emptyContainer}>
              <Settings size={64} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No hay productos</Text>
              <Text style={styles.emptySubtitle}>
                Agrega tu primer producto para comenzar
              </Text>
            </View>
          )}
        </ScrollView>

        <MenuItemModal
          visible={modalVisible}
          item={selectedItem}
          onClose={handleCloseModal}
          isEditing={isEditing}
        />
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    backgroundColor: '#FF6B35',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  categorySection: {
    marginBottom: 32,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#FF6B35',
  },
  menuItem: {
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
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  itemCategory: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  availabilityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  availableButton: {
    backgroundColor: '#10B981',
  },
  unavailableButton: {
    backgroundColor: '#6B7280',
  },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 18,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  availabilityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  availableText: {
    color: '#10B981',
  },
  unavailableText: {
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
});