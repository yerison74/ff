import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput
} from 'react-native';
import { useMantenimientos } from '../contexts/MantenimientosContext';

const DetallesScreen = ({ route, navigation }) => {
  const { obra } = route.params;
  const { cambiarEstadoObra } = useMantenimientos();
  
  const [showModal, setShowModal] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [loading, setLoading] = useState(false);

  // Estados disponibles
  const estadosDisponibles = [
    'Pendiente',
    'En Progreso',
    'Completado',
    'Cancelado',
    'Pausado'
  ];

  // Función para cambiar estado
  const handleCambiarEstado = async () => {
    if (!nuevoEstado) {
      Alert.alert('Error', 'Selecciona un estado');
      return;
    }

    if (nuevoEstado === obra.estado) {
      Alert.alert('Error', 'El nuevo estado debe ser diferente al actual');
      return;
    }

    setLoading(true);
    try {
      await cambiarEstadoObra(obra.id, nuevoEstado, 'Usuario Móvil', observaciones);
      Alert.alert('Éxito', 'Estado actualizado correctamente');
      setShowModal(false);
      setNuevoEstado('');
      setObservaciones('');
      
      // Actualizar la obra en la navegación
      navigation.setParams({
        obra: { ...obra, estado: nuevoEstado }
      });
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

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

      <TouchableOpacity
        style={styles.cambiarEstadoButton}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.cambiarEstadoButtonText}>Cambiar Estado</Text>
      </TouchableOpacity>

      {/* Modal para cambiar estado */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cambiar Estado</Text>
            
            <Text style={styles.modalLabel}>Estado actual: {obra.estado}</Text>
            
            <Text style={styles.modalLabel}>Nuevo estado:</Text>
            <View style={styles.estadosContainer}>
              {estadosDisponibles
                .filter(estado => estado !== obra.estado)
                .map(estado => (
                  <TouchableOpacity
                    key={estado}
                    style={[
                      styles.estadoOption,
                      nuevoEstado === estado && styles.estadoOptionSelected
                    ]}
                    onPress={() => setNuevoEstado(estado)}
                  >
                    <Text
                      style={[
                        styles.estadoOptionText,
                        nuevoEstado === estado && styles.estadoOptionTextSelected
                      ]}
                    >
                      {estado}
                    </Text>
                  </TouchableOpacity>
                ))}
            </View>
            
            <Text style={styles.modalLabel}>Observaciones (opcional):</Text>
            <TextInput
              style={styles.observacionesInput}
              value={observaciones}
              onChangeText={setObservaciones}
              placeholder="Agregar observaciones..."
              multiline
              numberOfLines={3}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowModal(false);
                  setNuevoEstado('');
                  setObservaciones('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleCambiarEstado}
                disabled={loading}
              >
                <Text style={styles.confirmButtonText}>
                  {loading ? 'Guardando...' : 'Confirmar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  cambiarEstadoButton: {
    backgroundColor: '#42A5F5',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cambiarEstadoButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  estadosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  estadoOption: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  estadoOptionSelected: {
    backgroundColor: '#42A5F5',
    borderColor: '#42A5F5',
  },
  estadoOptionText: {
    fontSize: 14,
    color: '#333',
  },
  estadoOptionTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  observacionesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  confirmButton: {
    backgroundColor: '#42A5F5',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DetallesScreen;












