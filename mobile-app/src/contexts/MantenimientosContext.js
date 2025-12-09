import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mantenimientosAPI } from '../services/api';

// Estado inicial
const initialState = {
  obras: [],
  loading: false,
  error: null,
  lastSync: null,
  searchQuery: '',
  filters: {
    estado: null,
    responsable: null
  }
};

// Tipos de acciones (solo lectura - sin modificaciones)
const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_OBRAS: 'SET_OBRAS',
  SET_SEARCH_QUERY: 'SET_SEARCH_QUERY',
  SET_FILTERS: 'SET_FILTERS',
  SET_LAST_SYNC: 'SET_LAST_SYNC',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
const mantenimientosReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    
    case ACTIONS.SET_OBRAS:
      return { ...state, obras: action.payload, loading: false, error: null };
    
    case ACTIONS.SET_SEARCH_QUERY:
      return { ...state, searchQuery: action.payload };
    
    case ACTIONS.SET_FILTERS:
      return { ...state, filters: { ...state.filters, ...action.payload } };
    
    case ACTIONS.SET_LAST_SYNC:
      return { ...state, lastSync: action.payload };
    
    default:
      return state;
  }
};

// Contexto
const MantenimientosContext = createContext();

// Provider
export const MantenimientosProvider = ({ children }) => {
  const [state, dispatch] = useReducer(mantenimientosReducer, initialState);

  // Cargar datos desde AsyncStorage al inicializar
  useEffect(() => {
    cargarDatosLocales();
  }, []);

  // Cargar datos locales desde AsyncStorage
  const cargarDatosLocales = async () => {
    try {
      const obrasGuardadas = await AsyncStorage.getItem('obras');
      const lastSync = await AsyncStorage.getItem('lastSync');
      
      if (obrasGuardadas) {
        dispatch({ type: ACTIONS.SET_OBRAS, payload: JSON.parse(obrasGuardadas) });
      }
      
      if (lastSync) {
        dispatch({ type: ACTIONS.SET_LAST_SYNC, payload: lastSync });
      }
    } catch (error) {
      console.error('Error al cargar datos locales:', error);
    }
  };

  // Guardar datos en AsyncStorage
  const guardarDatosLocales = async (obras) => {
    try {
      await AsyncStorage.setItem('obras', JSON.stringify(obras));
      await AsyncStorage.setItem('lastSync', new Date().toISOString());
    } catch (error) {
      console.error('Error al guardar datos locales:', error);
    }
  };

  // Obtener todas las obras
  const obtenerObras = async (filters = {}) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: ACTIONS.CLEAR_ERROR });
    
    // Timeout de seguridad: máximo 8 segundos
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Timeout: La solicitud tardó demasiado')), 8000);
    });
    
    try {
      console.log('[Context] Iniciando obtención de obras...');
      
      // Usar Promise.race para tener un timeout de seguridad
      const response = await Promise.race([
        mantenimientosAPI.obtenerObras(filters),
        timeoutPromise
      ]);
      
      console.log('[Context] Respuesta recibida:', response?.data ? 'OK' : 'Sin datos');
      
      // Manejar diferentes estructuras de respuesta
      let obras = null;
      if (response && response.data) {
        if (response.data.data) {
          // Estructura: { data: { success: true, data: [...] } }
          obras = response.data.data;
        } else if (Array.isArray(response.data)) {
          // Estructura: { data: [...] }
          obras = response.data;
        }
      }
      
      if (!obras || !Array.isArray(obras)) {
        console.warn('[Context] Formato de respuesta inesperado, usando array vacío');
        obras = [];
      }
      
      console.log('[Context] Obras obtenidas:', obras.length);
      dispatch({ type: ACTIONS.SET_OBRAS, payload: obras });
      await guardarDatosLocales(obras);
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      
      return obras;
    } catch (error) {
      console.error('[Context] Error al obtener obras:', error.message || error);
      
      // Si hay timeout o error, usar datos locales primero
      try {
        const obrasGuardadas = await AsyncStorage.getItem('obras');
        if (obrasGuardadas) {
          const obras = JSON.parse(obrasGuardadas);
          console.log('[Context] Usando datos locales guardados:', obras.length);
          dispatch({ type: ACTIONS.SET_OBRAS, payload: obras });
          dispatch({ type: ACTIONS.SET_LOADING, payload: false });
          return obras;
        }
      } catch (storageError) {
        console.error('[Context] Error al cargar datos locales:', storageError);
      }
      
      // Si no hay datos locales, usar array vacío (los datos simulados ya vienen del API)
      console.log('[Context] No hay datos locales, esperando datos simulados del API...');
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'No se pudieron cargar las obras. Intenta nuevamente.' });
      return [];
    }
  };

  // Buscar obras
  const buscarObras = async (query) => {
    if (!query.trim()) {
      return obtenerObras();
    }
    
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: ACTIONS.CLEAR_ERROR });
    
    try {
      const response = await mantenimientosAPI.buscarObras(query);
      const obras = response.data.data;
      
      dispatch({ type: ACTIONS.SET_OBRAS, payload: obras });
      dispatch({ type: ACTIONS.SET_SEARCH_QUERY, payload: query });
      
      return obras;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Error al buscar obras';
      dispatch({ type: ACTIONS.SET_ERROR, payload: errorMessage });
      throw error;
    }
  };

  // Obtener obra por ID
  const obtenerObraPorId = async (id) => {
    try {
      const response = await mantenimientosAPI.obtenerObraPorId(id);
      return response.data.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Error al obtener obra';
      throw new Error(errorMessage);
    }
  };

  // Obtener obra por código
  const obtenerObraPorCodigo = async (codigo) => {
    try {
      const response = await mantenimientosAPI.obtenerObraPorCodigo(codigo);
      return response.data.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Error al obtener obra';
      throw new Error(errorMessage);
    }
  };


  // Sincronizar datos
  const sincronizarDatos = async () => {
    try {
      await obtenerObras();
      dispatch({ type: ACTIONS.SET_LAST_SYNC, payload: new Date().toISOString() });
    } catch (error) {
      console.error('Error al sincronizar datos:', error);
      throw error;
    }
  };

  // Limpiar búsqueda
  const limpiarBusqueda = () => {
    dispatch({ type: ACTIONS.SET_SEARCH_QUERY, payload: '' });
    obtenerObras();
  };

  // Aplicar filtros
  const aplicarFiltros = (filters) => {
    dispatch({ type: ACTIONS.SET_FILTERS, payload: filters });
    obtenerObras(filters);
  };

  // Limpiar filtros
  const limpiarFiltros = () => {
    dispatch({ type: ACTIONS.SET_FILTERS, payload: { estado: null, responsable: null } });
    obtenerObras();
  };

  const value = {
    ...state,
    obtenerObras,
    buscarObras,
    obtenerObraPorId,
    obtenerObraPorCodigo,
    sincronizarDatos,
    limpiarBusqueda,
    aplicarFiltros,
    limpiarFiltros
  };

  return (
    <MantenimientosContext.Provider value={value}>
      {children}
    </MantenimientosContext.Provider>
  );
};

// Hook personalizado
export const useMantenimientos = () => {
  const context = useContext(MantenimientosContext);
  if (!context) {
    throw new Error('useMantenimientos debe ser usado dentro de MantenimientosProvider');
  }
  return context;
};

