import { spawnSync } from "node:child_process";
import mongoose from "mongoose";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:4053";
const debuggingUrl = process.env.CHROME_DEBUG_URL ?? "http://127.0.0.1:9333";
const smokeTag = `Browser smoke ${Date.now()}`;
const smokeStartedAt = new Date();
const routes = [
  ["/", "Good morning, Alex"],
  ["/dispatch", "Dispatch board"],
  ["/jobs", "Jobs"],
  ["/technicians", "Technicians"],
  ["/estimates", "Estimates"],
  ["/invoices", "Invoices"],
  ["/agreements", "Service agreements"],
  ["/inventory", "Inventory"],
  ["/customers", "Customers"],
];

const targetResponse = await fetch(`${debuggingUrl}/json/new?about:blank`, { method: "PUT" });
if (!targetResponse.ok) {
  throw new Error(`Chrome DevTools is unavailable at ${debuggingUrl}. Start headless Chrome with remote debugging enabled.`);
}
const target = await targetResponse.json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let commandId = 0;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const message = JSON.parse(String(event.data));
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message));
  else resolve(message.result);
});

function command(method, params = {}) {
  const id = ++commandId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await command("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? "Browser evaluation failed.");
  }
  return result.result?.value;
}

async function waitFor(check, label) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Timed out while waiting for ${label}.`);
}

await command("Page.enable");
await command("Runtime.enable");

for (const [path, expected] of routes) {
  await command("Page.navigate", { url: new URL(path, baseUrl).toString() });
  await waitFor(async () => {
    const body = await evaluate("document.body?.innerText ?? ''");
    return body.includes(expected);
  }, `${path} to render "${expected}"`);
  console.log(`PASS browser route ${path}`);
}

await command("Page.navigate", { url: new URL("/jobs", baseUrl).toString() });
await waitFor(async () => (await evaluate("document.body?.innerText ?? ''")).includes("Create job"), "jobs page");
await evaluate(`(() => {
  const button = [...document.querySelectorAll("button")].find((item) => item.textContent?.includes("Create job"));
  button?.click();
  return Boolean(document.querySelector('[role="dialog"]'));
})()`);
await waitFor(
  async () => await evaluate("Boolean(document.querySelector('[role=\"dialog\"] form'))"),
  "new job form",
);
await evaluate(`(() => {
  const form = document.querySelector('[role="dialog"] form');
  const setValue = (element, value) => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value")?.set;
    setter?.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const summary = form.querySelector('input[placeholder="Briefly describe the service request"]');
  const appointment = form.querySelector('input[type="datetime-local"]');
  setValue(summary, ${JSON.stringify(smokeTag)});
  setValue(appointment, "2026-12-05T17:00");
  form.querySelector('button[type="submit"]')?.click();
  return true;
})()`);

await waitFor(async () => {
  const result = await evaluate(`(async () => {
    const response = await fetch("/api/jobs");
    const records = await response.json();
    return records.some((job) => job.summary === ${JSON.stringify(smokeTag)});
  })()`);
  return result === true;
}, "new job creation");

const newJobNumber = await evaluate(`(async () => {
  const records = await (await fetch("/api/jobs")).json();
  return records.find((job) => job.summary === ${JSON.stringify(smokeTag)})?.jobNumber ?? "";
})()`);
if (!newJobNumber) throw new Error("The new browser-created job was not returned by the API.");

const runWorkflow = await evaluate(`(async () => {
  const send = async (path, method, body) => {
    const response = await fetch(path, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const value = await response.json();
    if (!response.ok) throw new Error(value.error ?? path + " failed");
    return value;
  };
  const job = await send("/api/jobs/${newJobNumber}/dispatch", "PATCH", {
    technicianCode: "TECH-106",
    scheduledAt: "2026-12-05T11:30:00.000Z",
  });
  const started = await send("/api/jobs/${newJobNumber}/status", "PATCH", { status: "in-progress" });
  const completed = await send("/api/jobs/${newJobNumber}/status", "PATCH", { status: "completed" });
  const estimate = await send("/api/estimates/EST-2081/status", "PATCH", { status: "Approved" });
  const before = await (await fetch("/api/inventory")).json();
  const item = before.find((record) => record.sku === "HVAC-FLT-1625");
  await send("/api/inventory/HVAC-FLT-1625/adjust", "PATCH", { delta: 1, reason: "Browser smoke restock" });
  const adjusted = await send("/api/inventory/HVAC-FLT-1625/adjust", "PATCH", { delta: -1, reason: "Browser smoke restore" });
  const agreement = await send("/api/agreements/AGR-3103/renew", "PATCH", {});
  return {
    jobCreated: Boolean(job.jobNumber),
    jobDispatched: job.status === "dispatched",
    jobStarted: started.status === "in-progress",
    jobCompleted: completed.status === "completed",
    estimateApproved: estimate.status === "Approved",
    inventoryRestored: adjusted.onHand === item.onHand,
    agreementRenewed: agreement.status === "Active",
  };
})()`);

for (const [name, passed] of Object.entries(runWorkflow)) {
  if (!passed) throw new Error(`Core browser workflow failed: ${name}`);
  console.log(`PASS browser workflow ${name}`);
}

socket.close();
await mongoose.connect(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/servicetitan_ref");
await Promise.all([
  mongoose.connection.collection("jobs").deleteOne({ jobNumber: newJobNumber }),
  mongoose.connection.collection("activities").deleteMany({
    relatedNumber: {
      $in: [newJobNumber, "EST-2081", "HVAC-FLT-1625", "AGR-3103"],
    },
    occurredAt: { $gte: smokeStartedAt },
  }),
]);
await mongoose.disconnect();
const seed = spawnSync("npm", ["run", "seed"], { stdio: "inherit" });
if (seed.status !== 0) throw new Error("The browser smoke cleanup seed did not finish successfully.");
console.log(`PASS browser smoke cleanup ${newJobNumber} removed; fixture records restored`);
