import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert
} from 'react-native';
import { X, Plus, Minus } from 'lucide-react-native';
import { useCart, Extra } from '@/contexts/CartContext';
import { MenuItem } from '@/contexts/MenuContext';

interface ProductModalProps {
  visible: boolean;
  product: MenuItem | null;
  onClose: () => void;
}

const availableExtras: Extra[] = [
  { id: '1', nombre: 'Queso extra', precio: 2000 },
  { id: '2', nombre: 'Tocineta', precio: 3000 },
  { id: '3', nombre: 'Aguacate', precio: 2500 },
  { id: '4', nombre: 'Piña', precio: 1500 },
  { id: '5', nombre: 'Champiñones', precio: 2000 },
  { id: '6', nombre: 'Salsa picante', precio: 0 },
  { id: '7', nombre: 'Sin cebolla', precio: 0 },
  { id: '8', nombre: 'Sin tomate', precio: 0 },
];

export default function ProductModal({ visible, product, onClose }: ProductModalProps) {
  const { addItem } = useCart();
  const [cantidad, setCantidad] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<Extra[]>([]);
  const [instrucciones, setInstrucciones] = useState('');

  const resetModal = () => {
    setCantidad(1);
    setSelectedExtras([]);
    setInstrucciones('');
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const toggleExtra = (extra: Extra) => {
    setSelectedExtras(prev => {
      const exists = prev.find(e => e.id === extra.id);
      if (exists) {
        return prev.filter(e => e.id !== extra.id);
      } else {
        return [...prev, extra];
      }
    });
  };

  const getExtrasTotal = () => {
    return selectedExtras.reduce((sum, extra) => sum + extra.precio, 0);
  };

  const getTotalPrice = () => {
    if (!product) return 0;
    return (product.precio + getExtrasTotal()) * cantidad;
  };

  const handleAddToCart = () => {
    if (!product) return;

    addItem({
      nombre: product.nombre,
      precio: product.precio,
      cantidad,
      extras: selectedExtras,
      instrucciones: instrucciones.trim() || undefined
    });

    // Cerrar modal inmediatamente y mostrar mensaje
    handleClose();
    
    // Mostrar mensaje de confirmación después de cerrar
    setTimeout(() => {
      Alert.alert(
        'Producto agregado',
        `${product.nombre} se agregó al carrito`,
        [{ text: 'OK' }]
      );
    }, 100);
  };

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString('es-CO')}`;
  };

  if (!product) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{product.nombre}</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <X size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.description}>{product.descripcion}</Text>
          <Text style={styles.basePrice}>Precio base: {formatPrice(product.precio)}</Text>

          {/* Cantidad */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cantidad</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setCantidad(Math.max(1, cantidad - 1))}
              >
                <Minus size={20} color="#FF6B35" />
              </TouchableOpacity>
              <Text style={styles.quantityText}>{cantidad}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setCantidad(cantidad + 1)}
              >
                <Plus size={20} color="#FF6B35" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Extras */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Extras y Personalizaciones</Text>
            {availableExtras.map((extra) => (
              <TouchableOpacity
                key={extra.id}
                style={[
                  styles.extraItem,
                  selectedExtras.find(e => e.id === extra.id) && styles.extraItemSelected
                ]}
                onPress={() => toggleExtra(extra)}
              >
                <View style={styles.extraInfo}>
                  <Text style={styles.extraName}>{extra.nombre}</Text>
                  {extra.precio > 0 && (
                    <Text style={styles.extraPrice}>+{formatPrice(extra.precio)}</Text>
                  )}
                </View>
                <View style={[
                  styles.checkbox,
                  selectedExtras.find(e => e.id === extra.id) && styles.checkboxSelected
                ]} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Instrucciones especiales */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instrucciones especiales</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej: Sin salsa rosada, bien cocido..."
              value={instrucciones}
              onChangeText={setInstrucciones}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Resumen de precio */}
          <View style={styles.priceSection}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Precio base:</Text>
              <Text style={styles.priceValue}>{formatPrice(product.precio)}</Text>
            </View>
            {getExtrasTotal() > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Extras:</Text>
                <Text style={styles.priceValue}>{formatPrice(getExtrasTotal())}</Text>
              </View>
            )}
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Cantidad:</Text>
              <Text style={styles.priceValue}>x{cantidad}</Text>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>{formatPrice(getTotalPrice())}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
            <Text style={styles.addButtonText}>
              Agregar al carrito - {formatPrice(getTotalPrice())}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 22,
  },
  basePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  quantityButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF6B35',
  },
  quantityText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    minWidth: 40,
    textAlign: 'center',
  },
  extraItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  extraItemSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FEF3C7',
  },
  extraInfo: {
    flex: 1,
  },
  extraName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  extraPrice: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
    marginTop: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  checkboxSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    textAlignVertical: 'top',
  },
  priceSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  priceValue: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  addButton: {
    backgroundColor: '#FF6B35',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});