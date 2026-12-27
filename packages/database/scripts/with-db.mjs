// Runs a command with a database ready: node with-db.mjs next dev
// DATABASE_URL set: uses it, nothing else happens.
// DATABASE_URL empty: starts a small local Postgres (PGlite) that keeps its data in
// .local-db at the project root, applies the migrations and points the command at it.
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const MIGRATIONS = fileURLToPath(new URL("../migrations", import.meta.url));
const ENV_FILE = path.join(ROOT, "apps/webapp/.env");
const DATA = path.join(ROOT, ".local-db");
const PORT_FILE = path.join(DATA, "port");

const [command, ...args] = process.argv.slice(2);
if (fs.existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

const urlFor = (port) => `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;

const isOpen = (port) =>
  new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1");
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("error", () => resolve(false));
  });

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer().once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

async function startLocalDb() {
  // only one process may open the data folder, so reuse a running one
  if (fs.existsSync(PORT_FILE)) {
    const port = Number(fs.readFileSync(PORT_FILE, "utf8"));
    if (port && (await isOpen(port))) return { port, stop: async () => {} };
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { PGLiteSocketServer } = await import("@electric-sql/pglite-socket");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");

  fs.mkdirSync(DATA, { recursive: true });
  const client = await PGlite.create(path.join(DATA, "data"));
  await migrate(drizzle({ client }), { migrationsFolder: MIGRATIONS });
  const port = await freePort();
  const server = new PGLiteSocketServer({ db: client, port, host: "127.0.0.1", maxConnections: 50 });
  await server.start();
  fs.writeFileSync(PORT_FILE, String(port));
  console.log("Using the local database in .local-db (set DATABASE_URL to use your own)");

  return {
    port,
    stop: async () => {
      fs.rmSync(PORT_FILE, { force: true });
      await server.stop();
      await client.close();
    },
  };
}

let stop = async () => {};
if (!process.env.DATABASE_URL) {
  const local = await startLocalDb();
  process.env.DATABASE_URL = urlFor(local.port);
  stop = local.stop;
}

const child = spawn(command, args, { stdio: "inherit", shell: process.platform === "win32" });
// the terminal sends Ctrl+C to the child too, wait for it so the database closes cleanly
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("error", (error) => {
  console.error(error.message);
  stop().finally(() => process.exit(1));
});
child.on("exit", (code) => stop().finally(() => process.exit(code ?? 0)));
