module.exports = {
  root: true,
  extends: '@react-native-community',
  parserOptions: {
    requireConfigFile: false,
    babelOptions: {parserOpts: {plugins: ['jsx', 'flow']}},
  },
};
