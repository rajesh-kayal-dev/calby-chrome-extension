import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import fs from "node:fs";

// Custom plugin to process & copy manifest.json and icons to dist
function copyExtensionAssets() {
  return {
    name: "copy-extension-assets",
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist");
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }

      // Read raw manifest
      const manifestPath = path.resolve(__dirname, "manifest.json");
      const manifestRaw = fs.readFileSync(manifestPath, "utf-8");
      const manifest = JSON.parse(manifestRaw);

      // Dynamically add production env domains if specified
      const webUrl = process.env.VITE_CALBY_WEB_URL;
      const apiUrl = process.env.VITE_EXTENSION_API_BASE_URL;

      if (webUrl) {
        try {
          const origin = new URL(webUrl).origin + "/*";
          if (!manifest.host_permissions.includes(origin)) {
            manifest.host_permissions.push(origin);
          }
          if (manifest.externally_connectable?.matches && !manifest.externally_connectable.matches.includes(origin)) {
            manifest.externally_connectable.matches.push(origin);
          }
        } catch {
          // ignore invalid url format
        }
      }

      if (apiUrl) {
        try {
          const origin = new URL(apiUrl).origin + "/*";
          if (!manifest.host_permissions.includes(origin)) {
            manifest.host_permissions.push(origin);
          }
        } catch {
          // ignore
        }
      }

      // Write processed manifest to dist/manifest.json
      fs.writeFileSync(
        path.resolve(outDir, "manifest.json"),
        JSON.stringify(manifest, null, 2),
        "utf-8"
      );

      // Copy icons folder if it exists
      const iconsSrc = path.resolve(__dirname, "public/icons");
      const iconsDst = path.resolve(outDir, "icons");
      if (fs.existsSync(iconsSrc)) {
        if (!fs.existsSync(iconsDst)) {
          fs.mkdirSync(iconsDst, { recursive: true });
        }
        for (const file of fs.readdirSync(iconsSrc)) {
          fs.copyFileSync(path.join(iconsSrc, file), path.join(iconsDst, file));
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env = { ...process.env, ...env };

  return {
    plugins: [react(), tailwindcss(), copyExtensionAssets()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
      target: "es2022",
      sourcemap: false,
      rollupOptions: {
        input: {
          popup: path.resolve(__dirname, "popup.html"),
          "service-worker": path.resolve(__dirname, "src/background/service-worker.ts"),
          "content-script": path.resolve(__dirname, "src/content/content-script.ts"),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name === "service-worker") return "service-worker.js";
            if (chunkInfo.name === "content-script") return "content-script.js";
            return "assets/[name]-[hash].js";
          },
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash].[ext]",
        },
      },
    },
  };
});
