module.exports = function override(config, env) {
  // Disable host checking for webpack dev server
  if (config.devServer) {
    config.devServer.allowedHosts = 'all';
  }
  return config;
};
