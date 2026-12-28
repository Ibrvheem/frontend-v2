#!/usr/bin/env node
// creates a new project from this template:
//   npx github:Ibrvheem/frontend-v2 my-app --mono | --single [--backend] [--github]
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";

const REPO = process.env.TEMPLATE_REPO || "https://github.com/Ibrvheem/frontend-v2.git";
const USAGE = "Usage: npx github:Ibrvheem/frontend-v2 <name> --mono | --single [--backend] [--github]";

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
  (a) => a.startsWith("-") && !["--mono", "--single", "--backend", "--github", "--no-install"].includes(a),
);
if (unknown) fail(`Unknown option ${unknown}\n${USAGE}`);
if (args.includes("--mono") && args.includes("--single")) fail("Pick --mono or --single, not both.");

let target = args.find((a) => !a.startsWith("-"));
let mode = args.includes("--mono") ? "mono" : args.includes("--single") ? "single" : null;
// login: built in (Better Auth and a database), or your own backend
let backend = args.includes("--backend");
// null, "private" or "public". nothing goes online unless asked
let github = args.includes("--github") ? "private" : null;

if (!target || !mode) {
  if (!process.stdin.isTTY) fail(USAGE);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  if (!target) target = (await rl.question("Project name: ")).trim();
  while (!mode) {
    const answer = (await rl.question("Monorepo or single app? (mono/single): ")).trim().toLowerCase();
    if (["mono", "m"].includes(answer)) mode = "mono";
    if (["single", "s"].includes(answer)) mode = "single";
  }
  while (!backend) {
    const answer = (await rl.question("Login: built-in or your own backend? (Enter for built-in / backend): ")).trim().toLowerCase();
    if (["", "built-in", "builtin"].includes(answer)) break;
    if (["backend", "b"].includes(answer)) backend = true;
  }
  while (!github) {
    const answer = (await rl.question("Create a GitHub repo? (Enter for no / private / public): ")).trim().toLowerCase();
    if (["", "no", "n"].includes(answer)) break;
    if (["private", "public"].includes(answer)) github = answer;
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

console.log(`\nCreating ${name} (${mode === "mono" ? "monorepo" : "single app"}, ${backend ? "your own backend" : "built-in login"})...`);
if (!run("git", ["clone", "--quiet", "--depth", "1", REPO, dest])) fail("Could not download the template.");
remove(".git");
if (backend) useBackend();
remove("bin");

const root = readJson("package.json");
delete root.bin;
delete root.files;
root.name = name;
writeJson("package.json", root);

if (mode === "single") flatten();

// keep the doc parts for this kind of project, drop the rest
const drop = ["template", mode === "mono" ? "single" : "mono", backend ? "builtin" : "backend"];
const keepParts = (s) => {
  for (const tag of drop) {
    s = s.replace(new RegExp(`<!-- ${tag} -->[\\s\\S]*?<!-- /${tag} -->\\n*`, "g"), "");
  }
  return s.replace(/<!-- \/?(mono|single|builtin|backend) -->\n/g, "");
};
for (const skill of ["forms-and-services", "design-rules", "code-review"]) {
  edit(`.claude/skills/${skill}/SKILL.md`, keepParts);
}
edit("README.md", (s) => {
  s = keepParts(s).replace(/^# .*/, `# ${name}`);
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

const committed =
  run("git", ["init", "--quiet", "--initial-branch=main"], dest) &&
  run("git", ["add", "--all"], dest) &&
  run("git", ["commit", "--quiet", "--message", "first commit"], dest);
if (!committed) console.error("\nCould not make the first commit. Your project is fine, commit it yourself.");
if (github) createRepo();

console.log(`
Done. Next:
  cd ${path.relative(process.cwd(), dest) || "."}${installed ? "" : "\n  pnpm install"}
  pnpm dev

${
  backend
    ? `Set BASE_URL in ${path.join(app, ".env")} to your backend's address first.
Login works once it is running. The README lists the endpoints it needs.`
    : `That's all: sign up works right away with a built-in local database,
and email codes print in the terminal. Before you deploy, add your own
DATABASE_URL and email key to ${path.join(app, ".env")}.`
}
`);

// puts the project on GitHub with the gh tool. the project stays usable if any of it fails
function createRepo() {
  const command = ["repo", "create", name, `--${github}`, "--source=.", "--push"];
  let problem = null;
  if (!committed) problem = "There is no commit to push yet.";
  else if (!run("gh", ["--version"], dest, "ignore")) problem = "The gh tool is not installed. Get it from https://cli.github.com";
  else if (!run("gh", ["auth", "status"], dest, "ignore")) problem = "You are not signed in to GitHub. Run: gh auth login";
  else if (!run("gh", command, dest)) problem = "GitHub refused, see the message above.";
  if (problem) console.error(`\nNo GitHub repo yet. ${problem}\nThen run this inside the project:\n  gh ${command.join(" ")}`);
}

// your backend owns the users and the data: swap the login code, drop Better Auth and the database
function useBackend() {
  for (const old of ["app/api/auth", "lib/email.ts", "lib/auth"]) remove("apps/webapp", old);
  remove("packages");
  fs.cpSync(at("bin/backend"), at("apps/webapp"), { recursive: true });

  const web = readJson("apps/webapp/package.json");
  delete web.dependencies["better-auth"];
  delete web.dependencies["@repo/database"];
  web.scripts.dev = "next dev";
  writeJson("apps/webapp/package.json", web);

  const pkg = readJson("package.json");
  for (const script of Object.keys(pkg.scripts)) if (script.startsWith("db:")) delete pkg.scripts[script];
  writeJson("package.json", pkg);

  swap("turbo.json", [
    ['"DATABASE_URL", "BETTER_AUTH_SECRET", "BETTER_AUTH_URL"', '"BASE_URL"'],
    ['"RESEND_API_KEY", "EMAIL_FROM", ', ""],
  ]);
  swap(".gitignore", [["\n# local dev database\n.local-db\n", ""]]);
  swap("apps/webapp/app/(legal)/cookie-policy/page.tsx", [
    [
      '["better-auth.session_token", "Keeps you signed in", "7 days"],',
      '["access_token", "Keeps you signed in", "7 days"],\n          ["refresh_token", "Renews your session", "7 days"],',
    ],
  ]);
  // the README's folder list sits in a code block, where the part markers would show
  edit("README.md", (s) =>
    s
      .replace(/^ *(lib\/email\.ts|lib\/db\/|migrations\/|scripts\/|packages\/database\/) .*\n/gm, "")
      .replace(/^( *)lib\/auth\/ .*\n/gm, "$&$1lib/api.ts         calls your backend as the signed-in user\n"),
  );
}

// one plain Next.js app: webapp moves to the root, the database package becomes lib/db
function flatten() {
  const web = readJson("apps/webapp/package.json");
  const db = backend ? { scripts: {} } : readJson("packages/database/package.json");

  for (const file of fs.readdirSync(at("apps/webapp"))) {
    if (file === "package.json" || file === ".gitignore") continue;
    if (fs.existsSync(at(file))) fail(`Template problem: ${file} exists in both the root and apps/webapp.`);
    fs.renameSync(at("apps/webapp", file), at(file));
  }
  if (!backend) moveDatabase();
  for (const old of ["apps", "packages", "turbo.json"]) remove(old);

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
    scripts: { ...web.scripts, ...(backend ? {} : { dev: "node scripts/with-db.mjs next dev" }), ...dbScripts },
    dependencies: sorted(dependencies),
    devDependencies: sorted({ ...db.devDependencies, ...web.devDependencies }),
  });
}

function moveDatabase() {
  fs.renameSync(at("packages/database/src"), at("lib/db"));
  fs.renameSync(at("packages/database/migrations"), at("migrations"));
  fs.renameSync(at("packages/database/drizzle.config.ts"), at("drizzle.config.ts"));
  fs.renameSync(at("packages/database/scripts"), at("scripts"));
  swap("drizzle.config.ts", [
    ["// one .env for the whole repo, it lives with the webapp\n", ""],
    ["../../apps/webapp/.env", ".env"],
    ["./src/schema/index.ts", "./lib/db/schema/index.ts"],
  ]);
  swap("scripts/with-db.mjs", [
    ['"../../../"', '"../"'],
    ["apps/webapp/.env", ".env"],
  ]);
}
