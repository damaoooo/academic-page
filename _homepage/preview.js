import Eleventy from "@11ty/eleventy";
import { createServer } from "vite";

const site = new Eleventy();
await site.init();
await site.watch();
const preview = await createServer({
  root: "_site",
  configFile: false,
  server: { host: "127.0.0.1", port: 50805, strictPort: true, fs: { allow: ["."] } },
});
await preview.listen();
preview.printUrls();
