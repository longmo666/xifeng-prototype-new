const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

const entries = {
  index: 'src/main.js',
  web: 'web/src/main.js',
  sfa: 'sfa/src/main.js',
  dealer: 'dealer/src/main.js',
  terminal: 'terminal/src/main.js',
};

const pages = {};
Object.keys(entries).forEach((key) => {
  pages[key] = {
    entry: entries[key],
    template: 'public/index.html',
    filename: `${key}.html`,
    chunks: ['chunk-vendors', 'chunk-common', key],
  };
});

module.exports = {
  devServer: {
    before(app) {
      app.get('/api/crm-workspace', (req, res) => res.json({ mode: 'offline-development' }));
    },
  },
  pages,
  publicPath: './',
  productionSourceMap: false,
  configureWebpack: {
    resolve: { alias: { '@shared': path.resolve(__dirname, 'shared') } },
    plugins: [
      new CopyPlugin([{
        from: 'pages/*',
        to: 'pages/[name].[ext]',
        transform: bytes => bytes.toString().split('../dist/').join('../'),
      }, {
        from: 'web/src/views/figma_history/preview',
        to: 'history/figma-make-crm',
      }, {
        from: 'dealer/src/views/prototype/preview',
        to: 'prototype/dealer',
      }, {
        from: 'sfa/src/views/prototype/preview',
        to: 'prototype/sfa',
      }, {
        from: 'terminal/src/views/prototype/preview',
        to: 'prototype/terminal',
      }]),
    ],
  },
  chainWebpack(config) {
    Object.keys(pages).forEach((key) => {
      config.plugins.delete(`prefetch-${key}`);
    });
  },
};
