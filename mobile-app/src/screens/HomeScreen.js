import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useMantenimientos } from '../contexts/MantenimientosContext';

const HomeScreen = ({ navigation }) => {
  const { obras, loading, error, obtenerObras, buscarObras, sincronizarDatos } = useMantenimientos();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    cargarObras();
  }, []);

  const cargarObras = async () => {
    try {
      console.log('[HomeScreen] Iniciando carga de obras...');
      const obras = await obtenerObras();
      console.log('[HomeScreen] Obras cargadas:', obras.length);
      
      // Si no hay obras después de cargar, mostrar mensaje
      if (obras.length === 0 && !loading) {
        console.log('[HomeScreen] No hay obras disponibles');
      }
    } catch (error) {
      console.error('[HomeScreen] Error al cargar obras:', error);
      Alert.alert('Error', 'No se pudieron cargar las obras. La app usará datos simulados.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await sincronizarDatos();
    } catch (error) {
      Alert.alert('Error', 'No se pudo sincronizar');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearch = async (text) => {
    setSearchQuery(text);
    if (text.trim()) {
      try {
        await buscarObras(text);
      } catch (error) {
        Alert.alert('Error', 'Error al buscar obras');
      }
    } else {
      await cargarObras();
    }
  };

  const getEstadoColor = (estado) => {
    const colores = {
      'ACTIVA': '#00BCD4',
      'INAUGURADA': '#2196F3',
      'TERMINADA': '#4CAF50',
      'DETENIDA': '#FFC107',
      'Pendiente': '#FFA726',
      'En Progreso': '#42A5F5',
      'Completado': '#66BB6A',
      'Cancelado': '#EF5350',
      'Pausado': '#AB47BC'
    };
    return colores[estado] || '#757575';
  };

  const renderObra = ({ item }) => (
    <TouchableOpacity
      style={styles.obraCard}
      onPress={() => navigation.navigate('Detalles', { obra: item })}
    >
      <View style={styles.obraHeader}>
        <Text style={styles.obraCodigo}>{item.codigo}</Text>
        <View
          style={[
            styles.estadoBadge,
            { backgroundColor: getEstadoColor(item.estado) }
          ]}
        >
          <Text style={styles.estadoText}>{item.estado}</Text>
        </View>
      </View>
      <Text style={styles.obraNombre}>{item.nombre}</Text>
      {item.responsable && (
        <Text style={styles.obraResponsable}>Responsable: {item.responsable}</Text>
      )}
    </TouchableOpacity>
  );

  if (loading && obras.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#42A5F5" />
        <Text style={styles.loadingText}>Cargando obras...</Text>
        {error && (
          <Text style={styles.errorText}>Error: {error}</Text>
        )}
        <Text style={styles.loadingSubtext}>Si tarda más de 8 segundos, la app usará datos simulados</Text>
      </View>
    );
  }
  
  // Si no hay obras pero tampoco está cargando, mostrar mensaje
  if (!loading && obras.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No hay obras disponibles</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={cargarObras}
        >
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Banner de solo lectura */}
      <View style={styles.readOnlyBanner}>
        <Text style={styles.readOnlyText}>📱 Modo Consulta - Solo Lectura</Text>
      </View>
      
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar obras..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={obras}
        renderItem={renderObra}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#42A5F5']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchQuery ? 'No se encontraron obras' : 'No hay obras disponibles'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  readOnlyBanner: {
    backgroundColor: '#E3F2FD',
    padding: 10,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#BBDEFB',
  },
  readOnlyText: {
    color: '#1976D2',
    fontSize: 13,
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  loadingSubtext: {
    marginTop: 10,
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 12,
    margin: 16,
    borderRadius: 8,
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
  },
  listContainer: {
    padding: 16,
  },
  obraCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  obraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  obraCodigo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  estadoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  estadoText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  obraNombre: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  obraResponsable: {
    fontSize: 12,
    color: '#666',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#42A5F5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HomeScreen;

