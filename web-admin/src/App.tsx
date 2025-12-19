import React, { useState } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar, 
  Toolbar,
  Typography,
  Container,
  Tabs,
  Tab,
  Box,
  Paper
} from '@mui/material';
import {  
  Dashboard,
  Assignment,
  CloudUpload,
  Settings,
  FollowTheSigns
} from '@mui/icons-material';
import FileUpload from './components/FileUpload';
import StatsDashboard from './components/StatsDashboard';
import ObrasTable from './components/ObrasTable';
import TramiteHistory from './components/UploadHistory';

const theme = createTheme({
  palette: {
    primary: {
      main: '#42A5F5',
    },
    secondary: {
      main: '#FFA726',
    },
  },
});

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function App() {
  const [tabValue, setTabValue] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleUploadComplete = () => {
    setRefreshTrigger(prev => prev + 1);
    // Cambiar a la pestaña de obras después de la carga
    setTabValue(1);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Assignment sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Sistema de Gestión de Mantenimientos
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="navigation tabs">
              <Tab 
                icon={<Dashboard />} 
                label="Dashboard" 
                iconPosition="start"
              />
              <Tab 
                icon={<Assignment />} 
                label="Obras" 
                iconPosition="start"
              />
              <Tab 
                icon={<CloudUpload />} 
                label="Cargar Archivos" 
                iconPosition="start"
              />
              <Tab 
                icon={<FollowTheSigns />} 
                label="Seguimiento de Trámites" 
                iconPosition="start"
              />
              <Tab 
                icon={<Settings />} 
                label="Configuración" 
                iconPosition="start"
              />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <StatsDashboard 
              refreshTrigger={refreshTrigger}
              onEstadoClick={(estado: string) => {
                // Enviar evento para que ObrasTable ajuste filtros por estado
                window.dispatchEvent(new CustomEvent('setObrasFilters', { detail: { estado } }));
                setTabValue(1);
              }}
            />
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <ObrasTable refreshTrigger={refreshTrigger} />
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <FileUpload 
              onUploadComplete={handleUploadComplete}
              onError={(error: unknown) => console.error('Upload error:', error)}
            />
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            <TramiteHistory />
          </TabPanel>

          <TabPanel value={tabValue} index={4}>
            <Box>
              <Typography variant="h5" gutterBottom>
                Configuración del Sistema
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Esta sección estará disponible en futuras versiones.
              </Typography>
            </Box>
          </TabPanel>
        </Paper>
      </Container>
    </ThemeProvider>
  );
}

export default App;
