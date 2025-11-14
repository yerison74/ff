import React from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Divider
} from '@mui/material';
import {
  CheckCircle,
  Warning,
  Info,
  TableChart
} from '@mui/icons-material';

const UploadInstructions: React.FC = () => {
  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        📋 Instrucciones para Cargar Datos
      </Typography>
      
      <Alert severity="info" sx={{ mb: 2 }}>
        <Typography variant="body2">
          <strong>Formato recomendado:</strong> Excel (.xlsx) o CSV para facilitar la edición
        </Typography>
      </Alert>

      <Typography variant="subtitle1" gutterBottom>
        📊 Estructura de la Plantilla
      </Typography>
      
      <List dense>
        <ListItem>
          <ListItemIcon>
            <TableChart color="primary" />
          </ListItemIcon>
          <ListItemText 
            primary="Columnas requeridas:"
            secondary="codigo, nombre, estado, fecha_inicio, fecha_fin_estimada, responsable, descripcion"
          />
        </ListItem>
        
        <ListItem>
          <ListItemIcon>
            <CheckCircle color="success" />
          </ListItemIcon>
          <ListItemText 
            primary="Estados válidos:"
            secondary="Pendiente, En Progreso, Completado, Cancelado, Pausado"
          />
        </ListItem>
        
        <ListItem>
          <ListItemIcon>
            <Info color="info" />
          </ListItemIcon>
          <ListItemText 
            primary="Formato de fechas:"
            secondary="YYYY-MM-DD (ejemplo: 2024-01-15)"
          />
        </ListItem>
      </List>

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle1" gutterBottom>
        🔧 Pasos para Usar la Plantilla
      </Typography>
      
      <List dense>
        <ListItem>
          <ListItemIcon>
            <CheckCircle color="success" />
          </ListItemIcon>
          <ListItemText 
            primary="1. Descargar plantilla"
            secondary="Haz clic en 'Descargar Plantilla Excel/CSV'"
          />
        </ListItem>
        
        <ListItem>
          <ListItemIcon>
            <CheckCircle color="success" />
          </ListItemIcon>
          <ListItemText 
            primary="2. Editar en Excel"
            secondary="Abre el archivo en Excel y modifica los datos según tus necesidades"
          />
        </ListItem>
        
        <ListItem>
          <ListItemIcon>
            <CheckCircle color="success" />
          </ListItemIcon>
          <ListItemText 
            primary="3. Guardar como CSV"
            secondary="Guarda el archivo como CSV (.csv) para subirlo al sistema"
          />
        </ListItem>
        
        <ListItem>
          <ListItemIcon>
            <CheckCircle color="success" />
          </ListItemIcon>
          <ListItemText 
            primary="4. Subir archivo"
            secondary="Arrastra el archivo CSV al área de carga o haz clic para seleccionarlo"
          />
        </ListItem>
      </List>

      <Alert severity="warning" sx={{ mt: 2 }}>
        <Typography variant="body2">
          <strong>Importante:</strong> Asegúrate de que los códigos de obra sean únicos. 
          Si un código ya existe, se actualizará la obra existente.
        </Typography>
      </Alert>
    </Paper>
  );
};

export default UploadInstructions;











