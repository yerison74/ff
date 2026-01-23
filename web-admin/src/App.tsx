import React, { useState } from 'react';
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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
    >
      {value === index && (
        <div className="p-2 sm:p-3 md:p-4 lg:p-6">
          {children}
        </div>
      )}
    </div>
  );
}

function App() {
  // Modo solo trámites: si REACT_APP_TRAMITES_ONLY=true, solo mostrar seguimiento de trámites
  const tramitesOnly = process.env.REACT_APP_TRAMITES_ONLY === 'true';
  
  // Si está en modo solo trámites, iniciar directamente en la pestaña de trámites (índice 3)
  const [tabValue, setTabValue] = useState(tramitesOnly ? 3 : 0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleTabChange = (newValue: number) => {
    setTabValue(newValue);
  };

  const handleUploadComplete = () => {
    setRefreshTrigger(prev => prev + 1);
    // Cambiar a la pestaña de obras después de la carga (solo si no está en modo solo trámites)
    if (!tramitesOnly) {
      setTabValue(1);
    }
  };

  // Definir todas las pestañas
  const allTabs = [
    { icon: <Dashboard />, label: 'Dashboard', index: 0 },
    { icon: <Assignment />, label: 'Obras', index: 1 },
    { icon: <CloudUpload />, label: 'Cargar Obras', index: 2 },
    { icon: <FollowTheSigns />, label: 'Seguimiento de Trámites', index: 3 },
    { icon: <Settings />, label: 'Configuración', index: 4 },
  ];

  // Filtrar pestañas según el modo
  const tabs = tramitesOnly 
    ? allTabs.filter(tab => tab.index === 3) // Solo mostrar trámites
    : allTabs; // Mostrar todas las pestañas

  return (
    <div className="min-h-screen bg-gray-50">
      {/* AppBar */}
      <header className="bg-[#42A5F5] text-white shadow-md">
        <div className="px-2 sm:px-3 md:px-4 py-2 sm:py-3">
          <div className="flex items-center">
            {tramitesOnly ? (
              <FollowTheSigns className="mr-2 sm:mr-3 text-xl sm:text-2xl" />
            ) : (
              <Assignment className="mr-2 sm:mr-3 text-xl sm:text-2xl" />
            )}
            <h1 className="text-base sm:text-lg md:text-xl font-semibold flex-grow">
              {tramitesOnly 
                ? 'Sistema de Seguimiento de Trámites'
                : 'Sistema de Gestión de Mantenimientos'
              }
            </h1>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="px-1 sm:px-2 md:px-3 lg:px-4 py-2 sm:py-3 md:py-4 w-full">
        <div className="bg-white rounded-lg shadow-lg w-full">
          {/* Tabs - Solo mostrar si hay más de una pestaña o no está en modo solo trámites */}
          {(!tramitesOnly || tabs.length > 1) && (
            <div className="border-b border-gray-200 overflow-x-auto">
              <div className="flex flex-nowrap min-w-full" role="tablist" aria-label="navigation tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.index}
                    onClick={() => handleTabChange(tab.index)}
                    role="tab"
                    aria-selected={tabValue === tab.index}
                    aria-controls={`simple-tabpanel-${tab.index}`}
                    id={`simple-tab-${tab.index}`}
                    className={`
                      flex items-center gap-1 sm:gap-2 px-2 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 font-medium text-xs sm:text-sm
                      transition-colors duration-200 whitespace-nowrap
                      border-b-2 border-transparent
                      ${tabValue === tab.index
                        ? 'text-[#42A5F5] border-[#42A5F5] bg-blue-50'
                        : 'text-gray-600 hover:text-[#42A5F5] hover:bg-gray-50'
                      }
                    `}
                  >
                    <span className="text-base sm:text-lg">{tab.icon}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab Panels */}
          {!tramitesOnly && (
            <>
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

              <TabPanel value={tabValue} index={4}>
                <div>
                  <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                    Configuración del Sistema
                  </h2>
                  <p className="text-gray-600">
                    Esta sección estará disponible en futuras versiones.
                  </p>
                </div>
              </TabPanel>
            </>
          )}

          <TabPanel value={tabValue} index={3}>
            <TramiteHistory />
          </TabPanel>
        </div>
      </div>
    </div>
  );
}

export default App;
