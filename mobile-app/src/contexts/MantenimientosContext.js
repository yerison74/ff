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

// Tipos de acciones
const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_OBRAS: 'SET_OBRAS',
  ADD_OBRA: 'ADD_OBRA',
  UPDATE_OBRA: 'UPDATE_OBRA',
  DELETE_OBRA: 'DELETE_OBRA',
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
    
    case ACTIONS.ADD_OBRA:
      return { ...state, obras: [...state.obras, action.payload] };
    
    case ACTIONS.UPDATE_OBRA:
      return {
        ...state,
        obras: state.obras.map(obra =>
          obra.id === action.payload.id ? action.payload : obra
        )
      };
    
    case ACTIONS.DELETE_OBRA:
      return {
        ...state,
        obras: state.obras.filter(obra => obra.id !== action.payload)
      };
    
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
    
    try {
      const response = await mantenimientosAPI.obtenerObras(filters);
      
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
        console.warn('Formato de respuesta inesperado:', response);
        obras = [];
      }
      
      dispatch({ type: ACTIONS.SET_OBRAS, payload: obras });
      await guardarDatosLocales(obras);
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      
      return obras;
    } catch (error) {
      console.error('Error al obtener obras:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Error al obtener obras';
      dispatch({ type: ACTIONS.SET_ERROR, payload: errorMessage });
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      throw error;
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

  // Cambiar estado de obra
  const cambiarEstadoObra = async (id, estado, usuario, observaciones = '') => {
    try {
      const response = await mantenimientosAPI.cambiarEstadoObra(id, estado, usuario, observaciones);
      const obraActualizada = response.data.data;
      
      dispatch({ type: ACTIONS.UPDATE_OBRA, payload: obraActualizada });
      
      // Actualizar datos locales
      const obrasActualizadas = state.obras.map(obra =>
        obra.id === id ? obraActualizada : obra
      );
      await guardarDatosLocales(obrasActualizadas);
      
      return obraActualizada;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Error al cambiar estado';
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
    cambiarEstadoObra,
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

