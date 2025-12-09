// metro.config.js
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const path = require('path');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */

// Obtener el directorio raíz del monorepo (un nivel arriba)
const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '..');

const config = {
  watchFolders: [projectRoot],
  
  resolver: {
    blockList: [
      // Ignorar node_modules del directorio raíz del monorepo
      new RegExp(`${monorepoRoot.replace(/\\/g, '/')}/node_modules/.*`),
      // Ignorar otros directorios del monorepo
      new RegExp(`${monorepoRoot.replace(/\\/g, '/')}/backend/.*`),
      new RegExp(`${monorepoRoot.replace(/\\/g, '/')}/web-admin/.*`),
    ],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
