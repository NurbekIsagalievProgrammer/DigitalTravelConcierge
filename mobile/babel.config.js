module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "react-native-reanimated/plugin",
      [
        "module-resolver",
        {
          root: ["./src"],
          alias: {
            "@app": "./src/app",
            "@shared": "./src/shared",
            "@entities": "./src/entities",
            "@features": "./src/features",
            "@pages": "./src/pages",
            "@processes": "./src/processes"
          }
        }
      ]
    ]
  };
};


