import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MenuItem {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  disponible: boolean;
}

interface MenuContextType {
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: number, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: number) => void;
  toggleItemAvailability: (id: number) => void;
  getItemsByCategory: (categoria: string) => MenuItem[];
  getAllCategories: () => string[];
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};

const defaultMenuItems: MenuItem[] = [
  {
    id: 1,
    nombre: 'Perro Caliente Clásico',
    descripcion: 'Salchicha, pan, salsas tradicionales',
    precio: 8000,
    categoria: 'Clásicos',
    disponible: true
  },
  {
    id: 2,
    nombre: 'Perro Especial Alejandra',
    descripcion: 'Salchicha, tocineta, queso, salsas especiales',
    precio: 12000,
    categoria: 'Especiales',
    disponible: true
  },
  {
    id: 3,
    nombre: 'Perro Mixto',
    descripcion: 'Salchicha, chorizo, queso gratinado',
    precio: 14000,
    categoria: 'Especiales',
    disponible: true
  },
  {
    id: 4,
    nombre: 'Hamburguesa Sencilla',
    descripcion: 'Carne, queso, lechuga, tomate',
    precio: 15000,
    categoria: 'Hamburguesas',
    disponible: true
  },
  {
    id: 5,
    nombre: 'Papas Francesas',
    descripcion: 'Porción grande con salsas',
    precio: 6000,
    categoria: 'Acompañantes',
    disponible: true
  },
  {
    id: 6,
    nombre: 'Gaseosa Personal',
    descripcion: 'Coca-Cola, Pepsi, Sprite',
    precio: 3000,
    categoria: 'Bebidas',
    disponible: true
  }
];

export const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(defaultMenuItems);

  // Cargar menú desde AsyncStorage al iniciar
  useEffect(() => {
    loadMenu();
  }, []);

  // Guardar menú en AsyncStorage cuando cambie
  useEffect(() => {
    saveMenu();
  }, [menuItems]);

  const loadMenu = async () => {
    try {
      const savedMenu = await AsyncStorage.getItem('menuItems');
      if (savedMenu) {
        const parsedMenu = JSON.parse(savedMenu);
        console.log('Cargando menú con', parsedMenu.length, 'items');
        setMenuItems(parsedMenu);
      } else {
        console.log('No hay menú guardado, usando menú por defecto');
        setMenuItems(defaultMenuItems);
      }
    } catch (error) {
      console.error('Error loading menu:', error);
      setMenuItems(defaultMenuItems);
    }
  };

  const saveMenu = async () => {
    try {
      await AsyncStorage.setItem('menuItems', JSON.stringify(menuItems));
    } catch (error) {
      console.error('Error saving menu:', error);
    }
  };

  const addMenuItem = (newItem: Omit<MenuItem, 'id'>) => {
    const id = Math.max(...menuItems.map(item => item.id), 0) + 1;
    const item: MenuItem = { ...newItem, id };
    setMenuItems(prev => [...prev, item]);
  };

  const updateMenuItem = (id: number, updatedItem: Partial<MenuItem>) => {
    setMenuItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, ...updatedItem } : item
      )
    );
  };

  const deleteMenuItem = (id: number) => {
    setMenuItems(prev => prev.filter(item => item.id !== id));
  };

  const toggleItemAvailability = (id: number) => {
    setMenuItems(prev => {
      const updatedItems = prev.map(item => 
        item.id === id ? { ...item, disponible: !item.disponible } : item
      );
      return updatedItems;
    });
  };

  const getItemsByCategory = (categoria: string) => {
    if (categoria === 'Todos') {
      return menuItems.filter(item => item.disponible);
    }
    return menuItems.filter(item => item.categoria === categoria && item.disponible);
  };

  const getAllCategories = () => {
    const categories = [...new Set(menuItems.map(item => item.categoria))];
    return ['Todos', ...categories];
  };

  return (
    <MenuContext.Provider value={{
      menuItems,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleItemAvailability,
      getItemsByCategory,
      getAllCategories
    }}>
      {children}
    </MenuContext.Provider>
  );
};