import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Keep publicDir disabled. Only this app's explicit, standalone brand/SEO assets
// are served and emitted; nothing is read from any other workspace application.
const staticRoot = resolve(dirname(fileURLToPath(import.meta.url)), "static");
function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(directory, entry.name))
      : [join(directory, entry.name)],
  );
}
function homepageAssets(): Plugin {
  return {
    name: "homepage-assets",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url?.split("?")[0];
        const asset = files(staticRoot).find(
          (file) =>
            `/${relative(staticRoot, file).split("\\").join("/")}` === url,
        );
        if (!asset) return next();
        const contentTypes: Record<string, string> = {
          svg: "image/svg+xml",
          png: "image/png",
          xml: "application/xml",
          txt: "text/plain; charset=utf-8",
          ttf: "font/ttf",
          woff2: "font/woff2",
        };
        response.setHeader(
          "Content-Type",
          contentTypes[asset.split(".").pop() ?? ""] ??
            "application/octet-stream",
        );
        response.end(readFileSync(asset));
      });
    },
    generateBundle() {
      for (const file of files(staticRoot).filter(
        (file) => !file.endsWith(".woff2"),
      ))
        this.emitFile({
          type: "asset",
          fileName: relative(staticRoot, file).split("\\").join("/"),
          source: readFileSync(file),
        });
    },
  };
}

export default defineConfig({
  plugins: [react(), homepageAssets()],
  publicDir: false,
  server: { port: 5173, strictPort: true },
});
