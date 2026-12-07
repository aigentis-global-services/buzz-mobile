import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { evaluate } from "./ci-required.mjs";

const green = { MOBILE: "success", MOBILE_SWIFT: "success" };
const unstarted = (name) => ({
  name,
  conclusion: "cancelled",
  runner_name: null,
  steps: [],
});
const started = (name, conclusion = "cancelled") => ({
  name,
  conclusion,
  runner_name: "GitHub Actions 7",
  steps: [{ name: "Set up job" }],
});
const swiftCancelled = { ...green, MOBILE_SWIFT: "cancelled" };

test("all lanes green passes", () => {
  assert.equal(evaluate({ results: green, strict: true }).ok, true);
});

test("PR: Swift jobs cancelled with no runner and 0 steps pass with a warning", () => {
  const result = evaluate({
    results: swiftCancelled,
    jobs: [
      unstarted("Mobile Swift (Native)"),
      unstarted("Mobile Swift (Release)"),
    ],
    strict: false,
  });
  assert.equal(result.ok, true);
  assert.equal(result.warnings.length, 2);
});

test("PR: one unstarted Swift job beside a green one passes", () => {
  const result = evaluate({
    results: swiftCancelled,
    jobs: [
      unstarted("Mobile Swift (Native)"),
      started("Mobile Swift (Release)", "success"),
    ],
    strict: false,
  });
  assert.equal(result.ok, true);
});

test("PR: a Swift job cancelled after running steps fails", () => {
  const result = evaluate({
    results: swiftCancelled,
    jobs: [
      started("Mobile Swift (Native)"),
      unstarted("Mobile Swift (Release)"),
    ],
    strict: false,
  });
  assert.equal(result.ok, false);
  assert.deepEqual(result.failures, ["MOBILE_SWIFT: cancelled"]);
});

test("PR: both conditions are required (runner without steps, steps without runner)", () => {
  for (const job of [
    { ...unstarted("Mobile Swift (Native)"), runner_name: "GitHub Actions 7" },
    { ...unstarted("Mobile Swift (Native)"), steps: [{ name: "Set up job" }] },
  ]) {
    const result = evaluate({
      results: swiftCancelled,
      jobs: [job],
      strict: false,
    });
    assert.equal(result.ok, false, JSON.stringify(job));
  }
});

test("PR: failure, skipped, no matching jobs, and Linux cancellations are never excused", () => {
  for (const [results, jobs] of [
    [
      { ...green, MOBILE_SWIFT: "failure" },
      [unstarted("Mobile Swift (Native)")],
    ],
    [{ ...green, MOBILE_SWIFT: "skipped" }, []],
    [swiftCancelled, []],
    [
      swiftCancelled,
      [
        unstarted("Mobile Swift (Native)"),
        started("Mobile Swift (Release)", "failure"),
      ],
    ],
    [{ ...green, MOBILE: "cancelled" }, [unstarted("Mobile (Checks)")]],
  ])
    assert.equal(
      evaluate({ results, jobs, strict: false }).ok,
      false,
      JSON.stringify(results),
    );
});

test("strict (main, schedule): unstarted Swift jobs fail", () => {
  const result = evaluate({
    results: swiftCancelled,
    jobs: [unstarted("Mobile Swift (Native)")],
    strict: true,
  });
  assert.equal(result.ok, false);
});

test("CLI on a strict event rejects every unsuccessful lane offline", () => {
  const run = (env) =>
    spawnSync(
      process.execPath,
      ["scripts/ci-required.mjs", "MOBILE", "MOBILE_SWIFT"],
      {
        cwd: fileURLToPath(new URL("..", import.meta.url)),
        env: { PATH: process.env.PATH, GITHUB_EVENT_NAME: "push", ...env },
        encoding: "utf8",
        timeout: 5000,
      },
    );
  assert.equal(run(green).status, 0);
  for (const lane of Object.keys(green))
    for (const result of ["failure", "skipped", "cancelled", ""])
      assert.equal(
        run({ ...green, [lane]: result }).status,
        1,
        `${lane}=${result}`,
      );
});

test("ci.yml wires the gate to every lane and keeps the Swift job names", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /name: Mobile Swift \(\$\{\{ matrix\.name \}\}\)/);
  assert.match(workflow, /needs: \[mobile, mobile-swift\]/);
  assert.match(
    workflow,
    /run: node scripts\/ci-required\.mjs MOBILE MOBILE_SWIFT$/m,
  );
});

test("simulator UI scripts run only on manual dispatch, outside the gate", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  const simulator = workflow.match(/^ {2}simulator_ui:\n([\s\S]*?)(?=^ {2}\w)/m)?.[1];
  assert.ok(simulator, "simulator_ui job must exist");
  assert.match(simulator, /^ {4}if: github\.event_name == 'workflow_dispatch'$/m);
  assert.doesNotMatch(simulator, /Mobile Swift/);
  const swift = workflow.match(/^ {2}mobile-swift:\n([\s\S]*?)(?=^ {2}\w)/m)?.[1];
  assert.ok(swift, "mobile-swift job must exist");
  for (const script of [
    "test-mobile-pagination-accessibility.sh",
    "test-mobile-carousel.sh",
    "test-mobile-member-picker.sh",
  ]) {
    assert.ok(simulator.includes(script), script);
    assert.ok(!swift.includes(script), script);
  }
  assert.match(swift, /swift test --package-path ios\/BuzzPushKit/);
  assert.match(swift, /-only-testing:RunnerTests/);
  assert.doesNotMatch(workflow, /needs: \[[^\]]*simulator_ui/);
});
