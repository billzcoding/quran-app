module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }]],
    plugins: [
      // NativeWind's className transform — inlined from
      // `react-native-css-interop/babel` so we can OMIT its
      // "react-native-worklets/plugin" line. That plugin only exists in
      // Reanimated 4; this project (Expo SDK 51) runs Reanimated 3.10.1,
      // where the worklets package doesn't exist — which was causing the
      // "Cannot find module 'react-native-worklets/plugin'" bundling error.
      require("react-native-css-interop/dist/babel-plugin").default,
      [
        "@babel/plugin-transform-react-jsx",
        { runtime: "automatic", importSource: "react-native-css-interop" },
      ],
      // Reanimated plugin must be listed last.
      "react-native-reanimated/plugin",
    ],
  };
};
