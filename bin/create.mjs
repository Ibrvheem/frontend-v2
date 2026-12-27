#!/usr/bin/env node
// creates a new project from this template:
//   npx github:Ibrvheem/frontend-v2 my-app --mono | --single
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";

const REPO = process.env.TEMPLATE_REPO || "https://github.com/Ibrvheem/frontend-v2.git";
const USAGE = "Usage: npx github:Ibrvheem/frontend-v2 <name> --mono | --single";

function fail(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

function run(cmd, args, cwd, stdio = "inherit") {
  return spawnSync(cmd, args, { cwd, stdio }).status === 0;
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(USAGE);
  process.exit(0);
}
const unknown = args.find(
  (a) => a.startsWith("-") && !["--mono", "--single", "--no-install"].includes(a),
);
if (unknown) fail(`Unknown option ${unknown}\n${USAGE}`);
if (args.includes("--mono") && args.includes("--single")) fail("Pick --mono or --single, not both.");

let target = args.find((a) => !a.startsWith("-"));
let mode = args.includes("--mono") ? "mono" : args.includes("--single") ? "single" : null;

if (!target || !mode) {
  if (!process.stdin.isTTY) fail(USAGE);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  if (!target) target = (await rl.question("Project name: ")).trim();
  while (!mode) {
    const answer = (await rl.question("Monorepo or single app? (mono/single): ")).trim().toLowerCase();
    if (["mono", "m"].includes(answer)) mode = "mono";
    if (["single", "s"].includes(answer)) mode = "single";
  }
  rl.close();
}

const dest = path.resolve(target);
const name = path.basename(dest);
if (!target || !/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
  fail("Use a lowercase project name with letters, numbers and dashes, like my-app.");
}
if (fs.existsSync(dest)) fail(`${dest} already exists.`);

const at = (...parts) => path.join(dest, ...parts);
const remove = (...parts) => fs.rmSync(at(...parts), { recursive: true, force: true });
const readJson = (file) => JSON.parse(fs.readFileSync(at(file), "utf8"));
const writeJson = (file, data) => fs.writeFileSync(at(file), JSON.stringify(data, null, 2) + "\n");
// replaces text that must be there, so a template change can't silently break this script
const swap = (file, pairs) =>
  edit(file, (s) => {
    for (const [from, to] of pairs) {
      if (!s.includes(from)) fail(`Template problem: "${from}" is not in ${file}.`);
      s = s.replace(from, to);
    }
    return s;
  });
const edit = (file, fn) => fs.writeFileSync(at(file), fn(fs.readFileSync(at(file), "utf8")));

console.log(`\nCreating ${name} (${mode === "mono" ? "monorepo" : "single app"})...`);
if (!run("git", ["clone", "--quiet", "--depth", "1", REPO, dest])) fail("Could not download the template.");
remove(".git");
remove("bin");

const root = readJson("package.json");
delete root.bin;
delete root.files;
root.name = name;
writeJson("package.json", root);

if (mode === "single") flatten();

// keep the README parts for this kind of project, drop the rest
edit("README.md", (s) => {
  const other = mode === "mono" ? "single" : "mono";
  for (const tag of ["template", other]) {
    s = s.replace(new RegExp(`<!-- ${tag} -->[\\s\\S]*?<!-- /${tag} -->\\n*`, "g"), "");
  }
  s = s.replace(new RegExp(`<!-- /?${mode} -->\\n`, "g"), "");
  s = s.replace(/^# .*/, `# ${name}`);
  return mode === "single" ? s.replaceAll("cd apps/webapp && ", "").replaceAll("apps/webapp/", "").replaceAll("packages/database/src", "lib/db") : s;
});

const app = mode === "mono" ? "apps/webapp" : ".";
const title = name.split(/[-_.]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
edit(path.join(app, "lib/config.ts"), (s) =>
  s.replace(/APP_NAME = ".*"/, `APP_NAME = "${title}"`).replace(/COMPANY_NAME = ".*"/, `COMPANY_NAME = "${title}"`),
);
fs.writeFileSync(
  at(app, ".env"),
  fs
    .readFileSync(at(app, ".env.example"), "utf8")
    .replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${randomBytes(32).toString("base64")}`),
);

let installed = false;
if (!args.includes("--no-install")) {
  if (run("pnpm", ["--version"], dest, "ignore")) {
    installed = run("pnpm", ["install", "--no-frozen-lockfile"], dest);
    if (!installed) console.error("\npnpm install failed. Your project is created, run it again inside the folder.");
  } else {
    console.error("\npnpm is not installed. Get it with: npm install -g pnpm");
  }
}

run("git", ["init", "--quiet"], dest);

console.log(`
Done. Next:
  cd ${path.relative(process.cwd(), dest) || "."}${installed ? "" : "\n  pnpm install"}
  pnpm dev

That's all: sign up works right away with a built-in local database,
and email codes print in the terminal. Before you deploy, add your own
DATABASE_URL and email key to ${path.join(app, ".env")}.
`);

// one plain Next.js app: webapp moves to the root, the database package becomes lib/db
function flatten() {
  const web = readJson("apps/webapp/package.json");
  const db = readJson("packages/database/package.json");

  for (const file of fs.readdirSync(at("apps/webapp"))) {
    if (file === "package.json" || file === ".gitignore") continue;
    if (fs.existsSync(at(file))) fail(`Template problem: ${file} exists in both the root and apps/webapp.`);
    fs.renameSync(at("apps/webapp", file), at(file));
  }
  fs.renameSync(at("packages/database/src"), at("lib/db"));
  fs.renameSync(at("packages/database/migrations"), at("migrations"));
  fs.renameSync(at("packages/database/drizzle.config.ts"), at("drizzle.config.ts"));
  fs.renameSync(at("packages/database/scripts"), at("scripts"));
  for (const old of ["apps", "packages", "turbo.json"]) remove(old);

  swap("drizzle.config.ts", [
    ["// one .env for the whole repo, it lives with the webapp\n", ""],
    ["../../apps/webapp/.env", ".env"],
    ["./src/schema/index.ts", "./lib/db/schema/index.ts"],
  ]);
  swap("scripts/with-db.mjs", [
    ['"../../../"', '"../"'],
    ["apps/webapp/.env", ".env"],
  ]);
  edit("pnpm-workspace.yaml", (s) => s.replace(/^packages:\n(?:[ \t]+-.*\n)+\n*/m, ""));
  edit(".gitignore", (s) => s.replace(/\n+# turbo\n\.turbo\n?/, "\n"));

  for (const file of fs.readdirSync(dest, { recursive: true })) {
    if (!/\.(tsx?|mjs|md)$/.test(file) || !fs.statSync(at(file)).isFile()) continue;
    const text = fs.readFileSync(at(file), "utf8");
    if (text.includes("@repo/database")) {
      fs.writeFileSync(at(file), text.replaceAll("@repo/database", "@/lib/db"));
    }
  }

  const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  const dependencies = { ...db.dependencies, ...web.dependencies };
  delete dependencies["@repo/database"];
  const dbScripts = Object.fromEntries(Object.entries(db.scripts).filter(([k]) => k.startsWith("db:")));
  writeJson("package.json", {
    name,
    version: web.version,
    private: true,
    packageManager: root.packageManager,
    scripts: { ...web.scripts, dev: "node scripts/with-db.mjs next dev", ...dbScripts },
    dependencies: sorted(dependencies),
    devDependencies: sorted({ ...db.devDependencies, ...web.devDependencies }),
  });
}
