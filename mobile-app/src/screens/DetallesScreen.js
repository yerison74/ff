import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const DetallesScreen = ({ route, navigation }) => {
  const { obra } = route.params;

  // Función para obtener color del estado
  const getEstadoColor = (estado) => {
    const colores = {
      'Pendiente': '#FFA726',
      'En Progreso': '#42A5F5',
      'Completado': '#66BB6A',
      'Cancelado': '#EF5350',
      'Pausado': '#AB47BC'
    };
    return colores[estado] || '#757575';
  };

  // Función para formatear fecha
  const formatearFecha = (fecha) => {
    if (!fecha) return 'No especificada';
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.codigo}>{obra.codigo}</Text>
        <View
          style={[
            styles.estadoBadge,
            { backgroundColor: getEstadoColor(obra.estado) }
          ]}
        >
          <Text style={styles.estadoText}>{obra.estado}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Información General</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Nombre:</Text>
            <Text style={styles.value}>{obra.nombre}</Text>
          </View>
          
          {obra.responsable && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Responsable:</Text>
              <Text style={styles.value}>{obra.responsable}</Text>
            </View>
          )}
          
          {obra.fecha_inicio && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Fecha de inicio:</Text>
              <Text style={styles.value}>{formatearFecha(obra.fecha_inicio)}</Text>
            </View>
          )}
          
          {obra.fecha_fin_estimada && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Fecha fin estimada:</Text>
              <Text style={styles.value}>{formatearFecha(obra.fecha_fin_estimada)}</Text>
            </View>
          )}
        </View>

        {obra.descripcion && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descripción</Text>
            <Text style={styles.descripcion}>{obra.descripcion}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fechas del Sistema</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Creado:</Text>
            <Text style={styles.value}>{formatearFecha(obra.created_at)}</Text>
          </View>
          
          {obra.updated_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Última actualización:</Text>
              <Text style={styles.value}>{formatearFecha(obra.updated_at)}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Indicador de solo lectura */}
      <View style={styles.readOnlyBanner}>
        <MaterialIcons name="visibility" size={16} color="#666" />
        <Text style={styles.readOnlyText}>Modo solo consulta - Solo lectura</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  codigo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  estadoBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  estadoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    width: 120,
  },
  value: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  descripcion: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  readOnlyBanner: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    margin: 20,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  readOnlyText: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default DetallesScreen;












