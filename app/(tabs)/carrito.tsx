import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Linking
} from 'react-native';
import { Trash2, Plus, Minus, MessageCircle, ShoppingBag } from 'lucide-react-native';
import { useCart } from '@/contexts/CartContext';
import { useAvailability, ServiceType } from '@/contexts/AvailabilityContext';
import { useOrders } from '@/contexts/OrderContext';

const WHATSAPP_NUMBER = '+56959273911'; // Cambiar por el número real

export default function CarritoScreen() {
  const { items, removeItem, updateQuantity, clearCart, getTotal } = useCart();
  const { disponible, tipoServicio, getServiceText } = useAvailability();
  const { addOrder } = useOrders();

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString('es-CO')}`;
  };

  const handleRemoveItem = (id: string, nombre: string) => {
    removeItem(id);
    setTimeout(() => {
      Alert.alert('Producto eliminado', `"${nombre}" se eliminó del carrito`);
    }, 100);
  };

  const generateWhatsAppMessage = () => {
    let message = 'Hola Alejandra, este es mi pedido:\n\n';
    
    // Agregar tipo de servicio
    message += `📍 Modalidad: ${getServiceText()}\n\n`;
    
    items.forEach((item, index) => {
      const itemTotal = item.precio + item.extras.reduce((sum, extra) => sum + extra.precio, 0);
      message += `${index + 1}. ${item.nombre} x${item.cantidad}\n`;
      message += `   Precio: ${formatPrice(item.precio)}\n`;
      
      if (item.extras.length > 0) {
        message += '   Extras:\n';
        item.extras.forEach(extra => {
          message += `   - ${extra.nombre}`;
          if (extra.precio > 0) {
            message += ` (+${formatPrice(extra.precio)})`;
          }
          message += '\n';
        });
      }
      
      if (item.instrucciones) {
        message += `   Instrucciones: ${item.instrucciones}\n`;
      }
      
      message += `   Subtotal: ${formatPrice(itemTotal * item.cantidad)}\n\n`;
    });
    
    message += `TOTAL: ${formatPrice(getTotal())}\n\n`;
    
    // Agregar información adicional según el tipo de servicio
    if (tipoServicio === 'despacho') {
      message += 'Por favor confirma la dirección de entrega.\n';
    } else if (tipoServicio === 'retiro') {
      message += 'Pasaré a recoger el pedido al local.\n';
    } else {
      message += 'Por favor confirma si es para retiro o despacho.\n';
    }
    
    message += 'Gracias! 😊';
    
    return message;
  };

  const handleWhatsAppOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos al carrito antes de hacer el pedido.');
      return;
    }

    // Verificar si el negocio está disponible
    if (!disponible) {
      Alert.alert(
        'No disponible',
        'Lo siento, en este momento no estamos disponibles para atender tu pedido.',
        [{ text: 'Entendido', style: 'default' }]
      );
      return;
    }

    // Crear el pedido en el sistema
    const orderId = addOrder({
      clienteNombre: 'Cliente WhatsApp',
      clienteTelefono: WHATSAPP_NUMBER,
      items: items.map(item => ({
        nombre: item.nombre,
        cantidad: item.cantidad,
        precio: item.precio,
        extras: item.extras,
        instrucciones: item.instrucciones,
      })),
      total: getTotal(),
      estado: 'recibido',
      tipoServicio: tipoServicio === 'ambos' ? 'retiro' : tipoServicio,
    });

    const message = generateWhatsAppMessage();
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;

    try {
      const supported = await Linking.canOpenURL(whatsappUrl);
      if (supported) {
        await Linking.openURL(whatsappUrl);
        
        // Mostrar información del pedido creado
        Alert.alert(
          'Pedido Enviado',
          `Tu pedido #${orderId.slice(-6)} ha sido enviado por WhatsApp. Puedes consultar su estado desde el menú.`,
          [
            { 
              text: 'OK', 
              onPress: () => clearCart() // Limpiar carrito después de enviar
            }
          ]
        );
      } else {
        Alert.alert(
          'WhatsApp no disponible',
          'WhatsApp no está instalado en este dispositivo.'
        );
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir WhatsApp');
    }
  };

  const handleClearCart = () => {
    Alert.alert(
      'Vaciar carrito',
      '¿Estás seguro de que quieres vaciar todo el carrito?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Vaciar', style: 'destructive', onPress: () => {
          clearCart();
          setTimeout(() => {
            Alert.alert('Carrito vaciado', 'Se han eliminado todos los productos del carrito');
          }, 100);
        }}
      ]
    );
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Carrito</Text>
          <Text style={styles.subtitle}>Tus productos seleccionados</Text>
        </View>
        
        <View style={styles.emptyContainer}>
          <ShoppingBag size={64} color="#D1D5DB" />
          <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
          <Text style={styles.emptySubtitle}>
            Agrega productos desde el menú para comenzar tu pedido
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.title}>Carrito</Text>
            <Text style={styles.subtitle}>{items.length} producto{items.length !== 1 ? 's' : ''}</Text>
          </View>
          <TouchableOpacity onPress={handleClearCart} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Vaciar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {items.map((item) => {
          const itemTotal = item.precio + item.extras.reduce((sum, extra) => sum + extra.precio, 0);
          
          return (
            <View key={item.id} style={styles.cartItem}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName}>{item.nombre}</Text>
                <TouchableOpacity
                  onPress={() => handleRemoveItem(item.id, item.nombre)}
                  style={styles.removeButton}
                >
                  <Trash2 size={18} color="#DC2626" />
                </TouchableOpacity>
              </View>

              <Text style={styles.itemPrice}>Precio base: {formatPrice(item.precio)}</Text>

              {item.extras.length > 0 && (
                <View style={styles.extrasContainer}>
                  <Text style={styles.extrasTitle}>Extras:</Text>
                  {item.extras.map((extra, index) => (
                    <Text key={index} style={styles.extraItem}>
                      • {extra.nombre}
                      {extra.precio > 0 && ` (+${formatPrice(extra.precio)})`}
                    </Text>
                  ))}
                </View>
              )}

              {item.instrucciones && (
                <View style={styles.instructionsContainer}>
                  <Text style={styles.instructionsTitle}>Instrucciones:</Text>
                  <Text style={styles.instructionsText}>{item.instrucciones}</Text>
                </View>
              )}

              <View style={styles.itemFooter}>
                <View style={styles.quantityContainer}>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, item.cantidad - 1)}
                  >
                    <Minus size={16} color="#FF6B35" />
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{item.cantidad}</Text>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, item.cantidad + 1)}
                  >
                    <Plus size={16} color="#FF6B35" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.itemTotal}>
                  {formatPrice(itemTotal * item.cantidad)}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total a pagar:</Text>
          <Text style={styles.totalAmount}>{formatPrice(getTotal())}</Text>
        </View>
        
        <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsAppOrder}>
          <MessageCircle size={24} color="#FFFFFF" />
          <Text style={styles.whatsappButtonText}>Pedir por WhatsApp</Text>
        </TouchableOpacity>
      </View>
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
  clearButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  clearButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  cartItem: {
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
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  removeButton: {
    padding: 8,
  },
  itemPrice: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  extrasContainer: {
    marginBottom: 8,
  },
  extrasTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  extraItem: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 8,
  },
  instructionsContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    minWidth: 24,
    textAlign: 'center',
  },
  itemTotal: {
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
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 12,
    borderTopWidth: 2,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  whatsappButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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