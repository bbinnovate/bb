import localFont from "next/font/local";

// Kept in the project so a build never waits on Google Fonts.
export const outfit = localFont({ src: "./outfit.woff2", weight: "100 900" });
export const poppins = localFont({
  src: [
    { path: "./poppins-Light.woff2", weight: "300" },
    { path: "./poppins-Regular.woff2", weight: "400" },
    { path: "./poppins-Medium.woff2", weight: "500" },
    { path: "./poppins-SemiBold.woff2", weight: "600" },
    { path: "./poppins-Bold.woff2", weight: "700" },
  ],
});
