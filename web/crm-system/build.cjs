// Build the migrated CRM in isolation: its global styles/plugins belong to the CRM frame only.
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');
const root = __dirname;
const crm = path.resolve(root, '../../../crm-product');
const fromCRM = createRequire(path.join(crm, 'package.json'));
const webpack = fromCRM('webpack');
const VueLoaderPlugin = fromCRM('vue-loader/lib/plugin');
const out = path.resolve(root, '../../public/crm-system');
const resolve = name => fromCRM.resolve(name);
const css = [resolve('vue-style-loader'), resolve('css-loader')];
const compiler = webpack({
  mode: 'production', devtool: false, context: root, entry: './entry.js',
  output: { path: out, filename: 'system.js', publicPath: './' },
  optimization: { minimize: false },
  resolve: {
    extensions: ['.js', '.vue', '.json'], alias: { '@': root, 'vue$': resolve('vue/dist/vue.esm.js'),
      'axios$': resolve('axios'), 'vuex$': resolve('vuex'), 'vue-router$': resolve('vue-router') },
    modules: [path.join(crm, 'node_modules'), 'node_modules'],
  },
  resolveLoader: { modules: [path.join(crm, 'node_modules')] },
  module: { rules: [
    { test: /\.vue$/, loader: resolve('vue-loader'), options: { compiler: fromCRM('vue-template-compiler') } },
    { test: /\.js$/, exclude: /node_modules/, loader: resolve('babel-loader'), options: {
      babelrc: false, configFile: false, presets: [resolve('@vue/babel-preset-jsx')],
      plugins: [resolve('@babel/plugin-transform-optional-chaining'), resolve('@babel/plugin-transform-class-properties'),
        [resolve('babel-plugin-import'), fromCRM('./babel.config').plugins[0][1], 'vxe-table']],
    } },
    { test: /\.css$/, use: css },
    { test: /\.less$/, use: [...css, { loader: resolve('less-loader'), options: { javascriptEnabled: true } }] },
    { test: /\.(png|jpe?g|gif|svg|woff2?|ttf|eot)$/, loader: resolve('file-loader'), options: { name: 'assets/[hash:12].[ext]', esModule: false } },
  ] },
  plugins: [new VueLoaderPlugin()],
  performance: { hints: false },
});
compiler.run((err, stats) => {
  if (err || stats.hasErrors()) {
    console.error(err || stats.toString({ all: false, errors: true }));
    process.exitCode = 1;
    return;
  }
  fs.copyFileSync(path.join(root, 'shell.html'), path.join(out, 'index.html'));
  console.log('Built original CRM system components.');
});
