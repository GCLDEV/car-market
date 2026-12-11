module.exports = function (api) {
  api.cache(true);

  const isTest = process.env.NODE_ENV === 'test';

  return {
    presets: [['babel-preset-expo'], ...(isTest ? [] : ['nativewind/babel'])],

    plugins: [
      ...(isTest ? ['dynamic-import-node'] : []),
      [
        'module-resolver',
        {
          root: ['./'],

          alias: {
            '@': './src',
            'tailwind.config': './tailwind.config.js',
          },
        },
      ],
      ...(isTest ? [] : ['react-native-worklets/plugin']),
    ],
  };
};
