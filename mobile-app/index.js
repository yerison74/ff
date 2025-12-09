import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Registrar el componente principal de la aplicación
AppRegistry.registerComponent(appName, () => App);
