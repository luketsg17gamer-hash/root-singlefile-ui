import { defineConfig, normalizePath } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";
import { scramjetPath } from "@mercuryworkshop/scramjet/path";
import { controllerPath } from "@mercuryworkshop/scramjet-controller/path";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const cdnBuild = mode === "cdn";

  return {
    publicDir: cdnBuild ? false : "public",
    plugins: cdnBuild
      ? []
      : [
          viteStaticCopy({
            structured: false,
            targets: [
              { src: `${normalizePath(scramjetPath)}/*`, dest: "scramjet" },
              { src: `${normalizePath(controllerPath)}/*`, dest: "controller" },
              { src: "singlefile.html", dest: "." },
            ],
          }),
        ],
    build: cdnBuild
      ? {
          outDir: "dist/cdn",
          emptyOutDir: true,
          lib: {
            entry: path.resolve(projectRoot, "src/main.ts"),
            name: "RootHome",
            formats: ["iife"],
            fileName: () => "root-ui.js",
            cssFileName: "root-ui",
          },
          cssCodeSplit: false,
          rollupOptions: {
            output: {
              inlineDynamicImports: true,
            },
          },
        }
      : undefined,
  };
});
