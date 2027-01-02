export default {
    locales: ["ru"],
    extract: {
        input: ["src/**/*.jsx"],
        output: "src/locales/{{language}}.js",
    },
};