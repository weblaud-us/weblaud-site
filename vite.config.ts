import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

const isNetlifyBuild = process.env.WEBLAUD_DEPLOY_TARGET === "netlify";
const DASHBOARD_DEV = "http://localhost:5174";

export default defineConfig(async () => ({
  define: {
    // Read through app/lib/review-build.ts: noindex headers on the review copy only.
    __WEBLAUD_REVIEW_BUILD__: JSON.stringify(isNetlifyBuild),
  },
  plugins: [
    tailwindcss(),
    reactRouter(),
    tsconfigPaths(),
    // Manual team-review builds only. Imported lazily so the Node/PM2 release
    // builds without @netlify/vite-plugin-react-router installed.
    isNetlifyBuild && (await import("@netlify/vite-plugin-react-router")).default(),
  ],
  server: {
    // The admin panel, client portal and emailed-link pages are a separate
    // app (weblaud-dashboard, `npm run dev` on :5174). Forward its paths
    // there, as nginx does in production (its deploy/nginx.conf), so
    // http://localhost:5173 behaves like weblaud.com.
    proxy: {
      "^/(portal|cpadmin|sign|email-preferences)(/|\\.data$|$)": DASHBOARD_DEV,
      "^/(dashboard-assets/|__dashboard-manifest|sw\\.js|manifest\\.webmanifest|icons/)": DASHBOARD_DEV,
    },
  },
}));
