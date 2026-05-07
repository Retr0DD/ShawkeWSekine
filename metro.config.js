// metro.config.js
const os = require('os');

// Polyfill availableParallelism if missing
if (typeof os.availableParallelism !== 'function') {
  os.availableParallelism = () => os.cpus().length;
}

module.exports = (async () => {
  const { getDefaultConfig } = require('@expo/metro-config');
  return await getDefaultConfig(__dirname);
})();
