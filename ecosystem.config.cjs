module.exports = {
  apps: [
    {
      name: 'piero-axiom',
      cwd: '/var/www/html/piero_axion',
      script: 'npm',
      args: 'run start',
      interpreter: 'none',
      env: {
        NODE_ENV: 'production',
        PORT: 4001,
      },
    },
  ],
};
