/**
 * Charge le .env pour que EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID soit disponible
 * et exposé au client via extra (fiable avec Expo Go et dev build).
 */
require("dotenv").config();

const appJson = require("./app.json");

module.exports = {
  ...appJson,
  expo: {
    ...appJson.expo,
    scheme: "animo54",
    extra: {
      EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID:
        process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
      EXPO_PUBLIC_USE_GOOGLE_MOCK:
        process.env.EXPO_PUBLIC_USE_GOOGLE_MOCK === "true" ||
        process.env.EXPO_PUBLIC_USE_GOOGLE_MOCK === "1",
    },
  },
};
