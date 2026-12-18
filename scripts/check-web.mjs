import { get } from "node:http";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import { createServer } from "node:net";
import { chromium, firefox, webkit } from "playwright";

// Tests within a group can build on each other's study progress.
const groups = [
  ["particles", "tools"],
  ["focus", "revision", "offline"],
  ["speaking", "planner", "exam", "reader", "transfer"],
  ["forms", "paths", "sensei", "memory"],
  ["quests"],
  ["visual"],
  ["ocr"],
  ["voice"],
  ["workshop"],
  ["lookup"],
  ["finder"],
  ["stories"],
  ["directory"],
  ["beginner"],
  ["downloads"],
  ["rooms"],
  ["coach"],
  ["catalog"],
  ["account"],
  ["course"],
  ["guide"],
  ["history"],
];
const tasks = process.argv.slice(2);
for (const name of tasks)
  assert.ok(groups.flat().includes(name), "Unknown test " + name);
assert.ok(
  fs.existsSync("dist/serve.mjs"),
  "Run npm run export:web before testing.",
);
const host = "127.0.0.1";
const openPort = createServer().listen(0, host);
await once(openPort, "listening");
const { port } = openPort.address();
openPort.close();
await once(openPort, "close");
const url = "http://" + host + ":" + port;
const server = spawn(
  process.execPath,
  ["dist/serve.mjs", "--port", String(port)],
  { stdio: ["ignore", "pipe", "inherit"] },
);
async function run(group) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    // Do not let a service worker intercept the two tests that replace the
    // hosted endpoint with the production handler and an in-memory store.
    serviceWorkers: group.some((name) => name === "account" || name === "rooms")
      ? "block"
      : "allow",
  });
  try {
    const p = await context.newPage();
    const errors = [];
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push(e.message));
    const go = async (path) => {
      await p.goto(url + path);
      await p.getByRole("tab", { name: "Learn", exact: true }).waitFor();
    };
    const btn = (name) => p.getByRole("button", { name, exact: true });
    const txt = (text) => p.getByText(text, { exact: true });
    const choose = async (name) => btn(name).first().click();
    const check = async () =>
      assert.ok(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll(".nl")].every(
              (el) => el.scrollWidth <= el.clientWidth + 2,
            ),
        ),
        "Overflow on " + p.url(),
      );
    for (const name of group) {
      console.log("Testing " + name);
      const { default: exercise } = await import("./browser/" + name + ".mjs");
      await exercise({ go, p, btn, txt, choose, assert, check, url, fs });
      assert.deepEqual(errors, []);
    }
  } finally {
    await context.close();
  }
}
let browser;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Preview could not start.");
    }),
  ]);
  const hosts = ["127.0.0.1", "localhost"];
  const probe = createServer().listen(0, "::1");
  try {
    await once(probe, "listening");
    probe.close();
    hosts.push("[::1]");
  } catch (error) {
    if (
      ![
        "EAFNOSUPPORT",
        "EADDRNOTAVAIL",
        "ENETUNREACH",
        "EPROTONOSUPPORT",
      ].includes(error.code)
    )
      throw error;
  }
  console.log("Checking lessons on " + hosts.join(", "));
  for (const address of hosts) {
    const lesson = await new Promise((resolve, reject) => {
      get(
        "http://" + address + ":" + port + "/reading",
        { headers: { Accept: "text/html" }, signal: AbortSignal.timeout(3000) },
        (response) => {
          let body = "";
          response.setEncoding("utf8");
          response.on("data", (chunk) => {
            body += chunk;
          });
          response.on("error", reject);
          response.on("end", () =>
            resolve({ status: response.statusCode, body }),
          );
        },
      ).on("error", reject);
    });
    assert.equal(lesson.status, 200);
    assert.match(lesson.body, /register-offline.js/);
  }
  const engine = process.env.STUDY_BROWSER ?? "chromium";
  assert.ok(["chromium", "firefox", "webkit"].includes(engine));
  console.log("Engine · " + engine);
  browser =
    engine === "firefox"
      ? await firefox.launch()
      : engine === "webkit"
        ? await webkit.launch()
        : await chromium.launch({
            executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
            args: [
              "--use-fake-device-for-media-stream",
              "--use-fake-ui-for-media-stream",
            ],
          });
  const selected = groups.filter(
    (group) => !tasks.length || group.some((name) => tasks.includes(name)),
  );
  for (const group of selected) await run(group);
  console.log(selected.flat().length + " browser journeys passed.");
} finally {
  server.kill();
  await browser?.close();
}
