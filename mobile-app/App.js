import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'react-native';
import { MantenimientosProvider } from './src/contexts/MantenimientosContext';

// Importar pantallas
import HomeScreen from './src/screens/HomeScreen';
import DetallesScreen from './src/screens/DetallesScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <MantenimientosProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" backgroundColor="#42A5F5" />
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#42A5F5',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: 'Mantenimientos',
              headerTitleAlign: 'center',
            }}
          />
          <Stack.Screen
            name="Detalles"
            component={DetallesScreen}
            options={{
              title: 'Detalles de Obra',
              headerTitleAlign: 'center',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </MantenimientosProvider>
  );
}