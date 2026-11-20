import { expect, test, type Browser, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Runs against the fake GitHub (development mode). Never touches a real repository.
const samples = path.resolve(__dirname, ".samples");
const CLEAR =
  "Business problem: managers cannot see the status of access requests. Objective: reduce turnaround. " +
  "Stakeholders: employees, managers and the security team.";

test.describe.configure({ mode: "serial" });

test("open mode hides the shared account header", async ({ page }) => {
  test.skip(process.env.E2E_AUTH_MODE !== "open", "Run with E2E_AUTH_MODE=open.");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "New requirement" })).toBeVisible();
  await expect(page.locator("header")).not.toContainText("Admin (shared)");
  await expect(page.locator("header")).not.toContainText("GitHub managed by the backend");
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("open mode tracks anonymous submissions without exposing a shared request list", async ({ page }) => {
  test.skip(process.env.E2E_AUTH_MODE !== "open", "Run with E2E_AUTH_MODE=open.");
  await page.goto("/");
  await page.getByLabel("Problem", { exact: true }).fill("Managers need to see access request status.");
  await page.getByLabel("Objective / Goal").fill("Reduce manual follow-up.");
  await page.getByLabel("Stakeholders / Users").fill("Employees and managers.");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await page.getByRole("button", { name: "Submit to AISDLC" }).click();
  await expect(page).toHaveURL(/\/my-requests\/req_/);
  await expect(page.getByRole("heading", { name: "My Access Requests" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your request has been submitted" })).toBeVisible();
  await expect(page.getByText(/individual sign-in/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "View request details" })).toBeVisible();
  await page.getByRole("button", { name: "View request details" }).click();
  await expect(page.getByRole("heading", { name: "Request details" })).toBeVisible();
  const title = await page.locator(".employee-request-title").textContent();
  const trackingPath = new URL(page.url()).pathname;

  await page.goto("/requests");
  await expect(page.getByRole("link", { name: title ?? "" })).toBeVisible();
  await page.goto(trackingPath);
  await expect(page.getByRole("heading", { name: title ?? "" })).toBeVisible();
});

async function signIn(browser: Browser, username: string): Promise<Page> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: `Sign in as ${username}` }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  return page;
}

async function connectGitHub(page: Page, login: string) {
  await page.goto("/account");
  await page.getByRole("link", { name: /Connect GitHub/ }).click();
  await page.getByLabel("GitHub account", { exact: true }).selectOption(login);
  await page.getByRole("button", { name: "Authorize" }).click();
  await expect(page.getByText("GitHub connected.")).toBeVisible();
  await expect(page.getByText(`Connected as ${login}`)).toBeVisible();
}

async function fakeState(page: Page) {
  const r = await page.request.post("/dev/fake-github/state");
  return r.json();
}

let requestUrl = "";

test("requirement boxes and uploads create the issue, then label it", async ({ browser }) => {
  const page = await signIn(browser, "alice");
  await page.goto("/new");
  await expect(page.getByText(/Do not upload secrets/)).toHaveCount(0);
  await expect(page.getByText(/is a public repository/)).toHaveCount(0);
  await page.getByLabel("Problem", { exact: true }).fill("Managers cannot see access request status.");
  await page.getByLabel("Objective / Goal").fill("Reduce turnaround time.");
  await page.getByLabel("Stakeholders / Users").fill("Employees and managers.");
  await page.getByLabel("Scope (in scope / out of scope)").fill("Include status tracking.");
  await page.getByLabel("Constraints / Compliance").fill("Follow company policy.");
  await page.getByLabel("Success criteria").fill("Requests are tracked within one day.");
  await page
    .getByLabel("Upload documents")
    .setInputFiles([
      path.join(samples, "requirements.pdf"),
      path.join(samples, "brief.docx"),
      path.join(samples, "scope.pptx"),
    ]);
  await expect(page.getByRole("list", { name: "Selected files" }).getByRole("listitem")).toHaveCount(3);
  await page.getByRole("button", { name: "Preview" }).click();

  await expect(page.getByRole("heading", { name: "Preview" })).toBeFocused();
  await expect(page.getByText(/PDF · 3 pages/)).toBeVisible();
  await expect(page.getByText(/PPTX · 2 slides/)).toBeVisible();
  await expect(page.getByText("Looks complete for the readiness check.")).toBeVisible();
  await page.getByText("Issue body preview").click();
  await expect(page.locator("pre.body-preview")).toContainText("## Source documents");
  await expect(page.locator("pre.body-preview")).toContainText("UNTRUSTED SOURCE MATERIAL");
  for (const text of [
    "Managers cannot see access request status.",
    "Reduce turnaround time.",
    "Employees and managers.",
    "Include status tracking.",
    "Follow company policy.",
    "Success criteria: Requests are tracked within one day.",
  ]) {
    await expect(page.locator("pre.body-preview")).toContainText(text);
  }

  const submit = page.getByRole("button", { name: "Submit to AISDLC" });
  const submitted = page.waitForRequest(
    (request) => request.method() === "POST" && request.url().endsWith("/api/requests"),
  );
  await submit.dblclick(); // a double-click must still create one issue
  const payload = (await submitted).postDataJSON();
  expect(payload.fields).toMatchObject({
    business_problem: "Managers cannot see access request status.",
    objective: "Reduce turnaround time.",
    stakeholders: "Employees and managers.",
    scope: "Include status tracking.",
    constraints: "Follow company policy.",
  });
  expect(payload.pasted_text).toContain("Success criteria: Requests are tracked within one day.");
  await expect(page).toHaveURL(/\/my-requests\/req_/);
  await expect(page.getByRole("heading", { name: "Your request has been submitted" })).toBeVisible();
  await expect(page.getByText(/Under review/).first()).toBeVisible();
  await expect(page.getByRole("list", { name: "Request progress" })).toContainText("BRD generation");
  await expect(page.getByRole("link", { name: /GitHub issue #\d+/ })).toHaveCount(0);
  requestUrl = new URL(page.url()).pathname.replace("/my-requests/", "/requests/");

  const state = await fakeState(page);
  const issues = Object.values(state.issues) as { author: string; labels: string[] }[];
  expect(issues).toHaveLength(1);
  expect(issues[0]?.author).toBe("aisdlc-portal[bot]");
  const startAdd = state.label_log.find((e: string[]) => e[1] === "add" && e[2] === "sdlc:start");
  expect(startAdd[3]).toBe("aisdlc-portal[bot]");
  await page.context().close();
});

test("AISDLC asks a question and the requester answers as themself", async ({ browser }) => {
  const page = await signIn(browser, "alice");
  await page.goto("/new");
  await page.getByText("Additional details (optional)").click();
  await page.getByLabel("Additional requirement text").fill("Lorem ipsum dolor sit amet, consectetur adipiscing elit.");
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByText(/AISDLC will probably ask about/)).toBeVisible();
  await page.getByRole("button", { name: "Submit to AISDLC" }).click();
  await expect(page.getByRole("heading", { name: "Action required" })).toBeVisible();
  await expect(page.getByText(/Please provide: business problem/)).toBeVisible();
  const detailUrl = page.url();

  await expect(page.getByRole("link", { name: "Connect GitHub" })).toBeVisible();
  await connectGitHub(page, "alice-gh");
  await page.goto(detailUrl);
  await page.getByLabel("Your response").fill(CLEAR);
  await page.getByRole("button", { name: "Provide information" }).click();
  await expect(page.getByText("Thanks—your information was sent to the IT team.")).toBeVisible();
  await expect(page.getByText(/Under review/).first()).toBeVisible();

  const state = await fakeState(page);
  const all = Object.values(state.comments).flat() as { author: string; body: string }[];
  const answer = all.find((c) => c.body.startsWith("Business problem: managers"));
  expect(answer?.author).toBe("alice-gh");
  await page.context().close();
});

test("a code-owner reviewer reviews the artifact and approves under their own login", async ({ browser }) => {
  const page = await signIn(browser, "bob");
  await connectGitHub(page, "bob-gh");
  await page.goto("/requests");
  const assigned = page.getByRole("region", { name: "Assigned to me for review" });
  await expect(assigned.getByRole("link").first()).toBeVisible();
  await page.goto(requestUrl);
  await page.getByRole("link", { name: "Review" }).click();

  await expect(page.getByRole("heading", { name: /BRD review/ })).toBeVisible();
  await expect(page.locator(".mermaid-box svg")).toBeVisible();
  await page.getByRole("tab", { name: /Diff/ }).click();
  await expect(page.locator(".diff").first()).toContainText("+# BRD");
  await page.getByRole("tab", { name: "QC scorecard" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("QC: PASS 0.86");
  await expect(page.getByRole("list", { name: "Approval checks" })).toContainText("code owner");

  await page.getByRole("button", { name: "Approve…" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("merges this pull request and starts the next stage");
  const confirm = dialog.getByRole("button", { name: "Approve on GitHub" });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel(/I have reviewed/).check();
  await confirm.click();
  await expect(page.getByText(/Approved on GitHub as bob-gh/)).toBeVisible();

  const state = await fakeState(page);
  const reviews = Object.values(state.reviews).flat() as { author: string; state: string }[];
  expect(reviews).toEqual([{ author: "bob-gh", state: "APPROVED" }]);
  await page.goto(requestUrl);
  await expect(page.getByRole("cell", { name: "PRD" })).toBeVisible();
  await page.context().close();
});

test("an unassigned reviewer cannot see or act on the request", async ({ browser }) => {
  const page = await signIn(browser, "carol");
  await connectGitHub(page, "carol-gh");
  await page.goto("/requests");
  // carol is not assigned, so the request is invisible to her
  await page.goto(requestUrl);
  await expect(page.getByText("Request not found, or you do not have access to it.")).toBeVisible();
  await page.context().close();
});

test("a new user without a work account signs in with GitHub", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByText("New here? Use your GitHub account")).toBeVisible();
  await page.getByRole("link", { name: "Sign in with GitHub" }).click();
  await page.getByLabel(/create a new GitHub account/).fill("newbie-gh");
  await page.getByRole("button", { name: "Authorize" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(page.getByText(/newbie-gh · Requester · GitHub: newbie-gh/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "New requirement" })).toBeVisible();
  await page.goto("/account");
  await expect(page.getByText(/this connection is your identity/)).toBeVisible();
  await ctx.close();
});

test("a GitHub user without repository access is refused with an explanation", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/");
  await page.getByRole("link", { name: "Sign in with GitHub" }).click();
  await page.getByLabel("GitHub account", { exact: true }).selectOption("mallory-gh");
  await page.getByRole("button", { name: "Authorize" }).click();
  await expect(page.getByText(/doesn't have access to the AISDLC repository yet/)).toBeVisible();
  await ctx.close();
});
