import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { WebClient } from "@slack/web-api";

// Set disposable credentials before loading the modules that construct the SDKs.
// The test process has no live fetch transport or Slack API method.
Object.assign(process.env, {
  NEXT_PUBLIC_SUPABASE_URL: "https://database.invalid",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_test_only",
  RESEND_API_KEY: "re_test_only",
  SLACK_BOT_TOKEN: "xoxb-test-only",
  SLACK_LEADS_CHANNEL: "test-brands",
  SLACK_APPLICATIONS_CHANNEL: "test-creators",
});

const calls = [];
let failInsert, failNotifications;
mock.method(globalThis, "fetch", async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  const body = await request.json();
  calls.push({ url, request, body });
  if (url.origin === "https://database.invalid") {
    return failInsert
      ? Response.json({ message: "insert denied" }, { status: 403 })
      : new Response(null, { status: 201 });
  }
  if (url.origin === "https://api.resend.com") {
    if (failNotifications) throw new Error("email offline");
    return Response.json({ id: "mock-email" });
  }
  throw new Error(`Unexpected request to ${url.origin}`);
});
mock.method(WebClient.prototype, "apiCall", async (method, body) => {
  calls.push({ method, body });
  if (failNotifications) throw new Error("Slack offline");
  return { ok: true };
});

const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../../src", import.meta.url)) },
});
const { POST: brand } = load("@/app/api/leads/brand/route.ts");
const { POST: creator } = load("@/app/api/leads/creator/route.ts");
const { getClientIp } = load("@/lib/rateLimit.ts");

beforeEach((t) => {
  calls.length = 0;
  failInsert = failNotifications = false;
  for (const level of ["warn", "error", "log"]) t.mock.method(console, level, () => {});
});
afterEach(() => {
  for (const { url } of calls) {
    if (url) assert.ok(["https://database.invalid", "https://api.resend.com"].includes(url.origin));
  }
});

function post(handler, data, headers = {}) {
  return handler(new Request("http://localhost/api/leads", {
    method: "POST", headers, body: JSON.stringify(data),
  }));
}

const email = "test@example.invalid";
const forms = [
  {
    name: "brand", handler: brand, honeypot: "companyLinkedInUrl",
    table: "brand_leads", channel: "test-brands",
    data: {
      email, companyName: "Example", contactName: "Sam", budget: "$50k-$150k",
      platforms: ["youtube"], timeline: "June", goal: "Awareness", interestedCreator: "Jo",
    },
    row: {
      email, company_name: "Example", contact_name: "Sam", budget: "$50k-$150k",
      platforms: ["youtube"], timeline: "June", goal: "Awareness", interested_creator: "Jo",
      website: null,
    },
  },
  {
    name: "creator", handler: creator, honeypot: "personalWebsiteUrl",
    table: "creator_applications", channel: "test-creators",
    data: { email, fullName: "Jo", niche: "Travel", socialLinks: { instagram: "@example" } },
    row: {
      email, full_name: "Jo", niche: "Travel", social_links: { instagram: "@example" },
      location: null,
    },
  },
];

for (const { name, handler, data, table, channel, row, honeypot } of forms) {
  test(`${name} saves once with insert-only RLS before notifying`, async () => {
    const response = await post(handler, data);
    assert.equal(response.status, 201);
    assert.equal((await response.json()).success, true);
    assert.equal(calls.length, 3);
    const [insert, confirmation, slack] = calls;
    assert.equal(insert.url.pathname, "/rest/v1/" + table);
    assert.equal(insert.request.method, "POST");
    assert.ok(!insert.url.searchParams.has("select"));
    assert.doesNotMatch(insert.request.headers.get("prefer") ?? "", /return=representation/i);
    assert.deepEqual(insert.body, [row]);
    assert.equal(confirmation.url.href, "https://api.resend.com/emails");
    assert.deepEqual([confirmation.body.to].flat(), [email]);
    assert.equal(slack.method, "chat.postMessage");
    assert.equal(slack.body.channel, channel);
    assert.ok(slack.body.text.includes(email));
  });
  test(`${name} rejects invalid data and silently discards honeypots`, async () => {
    assert.equal((await post(handler, { ...data, email: "bad" })).status, 400);
    assert.equal((await post(handler, { ...data, [honeypot]: "bot" })).status, 201);
    assert.equal(calls.length, 0);
  });
  test(`${name} returns 500 without notifications when storage fails`, async () => {
    failInsert = true;
    assert.equal((await post(handler, data)).status, 500);
    assert.equal(calls.length, 1);
  });
  test(`${name} keeps a saved lead when notifications fail`, async () => {
    failNotifications = true;
    assert.equal((await post(handler, data)).status, 201);
    assert.equal(calls.length, 3);
  });
}

test("the seventh request is throttled per form and per client only", async () => {
  const headers = { "x-vercel-forwarded-for": "192.0.2.1" };
  for (const { handler } of forms) {
    for (let i = 0; i < 6; i++) assert.equal((await post(handler, {}, headers)).status, 400);
    const limited = await post(handler, {}, headers);
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);
    assert.equal((await post(handler, {}, { "x-real-ip": "192.0.2.2" })).status, 400);
    for (let i = 0; i < 8; i++) assert.equal((await post(handler, {})).status, 400);
  }
  assert.equal(calls.length, 0);
});

test("IP lookup prefers Vercel and falls back to the last forwarded hop", () => {
  const headers = new Headers({ "x-forwarded-for": "192.0.2.1, 192.0.2.2" });
  assert.equal(getClientIp({ headers }), "192.0.2.2");
  headers.set("x-vercel-forwarded-for", "192.0.2.3");
  assert.equal(getClientIp({ headers }), "192.0.2.3");
});
