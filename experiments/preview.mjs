import { preview } from "astro";
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Mount only built output. Do not expose sources, checkouts or the parent artifacts directory.
export async function serve() {
  mkdirSync("artifacts", { recursive: true });
  const directory = mkdtempSync("artifacts/overlay-");
  const cleanup = () => rmSync(directory, { force: true, recursive: true });
  try {
    cpSync("dist", directory, { recursive: true });
    cpSync("artifacts/homepage_test", directory + "/homepage_test", { recursive: true });
    const server = await preview({ outDir: resolve(directory), server: { host: "127.0.0.1", port: 4394 } });
    return {
      url: "http://127.0.0.1:" + server.port + "/homepage_test/",
      async close() {
        await server.stop();
        cleanup();
      },
    };
  } catch (error) {
    cleanup();
    throw error;
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await serve();
  console.log(server.url);
  process.once("SIGINT", () => server.close());
  process.once("SIGTERM", () => server.close());
}
