const path = require('path');

const componentsRegister = function componentsRegister() {
  const files = require.context(
    '@/components/form/form-control',
    false,
    /\.vue$/,
  );
  const modules = {};

  files.keys().forEach((key) => {
    const name = path.basename(key, '.vue');

    modules[name] = files(key).default || files(key);
  });
  return modules;
};

export default componentsRegister;
