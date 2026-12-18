import { describe, expect, it } from "vitest";
import { plainOutput, progressText, updatePRAction, warningText } from "./task";

const t = (k: string, o?: Record<string, unknown>) => (o ? `${k}${JSON.stringify(o)}` : k);

// FTR.HMR.DEV-0004 qa WRN-01: the warnings of a task in the language of the interface.
describe("the warnings of a task", () => {
  it("translates the warnings of the core and keeps their files", () => {
    expect(warningText(t, "The agent changed existing tests or CI files: a.test.ts, ci.yml")).toBe('task.warning.protected{"files":"a.test.ts, ci.yml"}');
    expect(warningText(t, "The agent changed the dependencies, the PR needs a review by a person: go.mod")).toBe('task.warning.dependencies{"files":"go.mod"}');
    expect(warningText(t, "The agent was stopped: it kept repeating the same action with no result.")).toBe('task.warning.stalled{"files":""}');
  });
  it("shows an unknown warning as it came", () => {
    expect(warningText(t, "Something new")).toBe("Something new");
  });
});

// FTR.HMR.DEV-0004 qa PRG-01: the preparation phases of a task in the language of the interface.
describe("the progress of a task", () => {
  it("translates the phases of the core and keeps an agent message", () => {
    expect(progressText(t, "Reading the PR and its failed checks")).toBe("task.progress.readingPr");
    expect(progressText(t, "Merging the default branch into the PR")).toBe("task.progress.merging");
    expect(progressText(t, "Preparing the working copy")).toBe("task.progress.preparing");
    expect(progressText(t, "Uploading the working copy to Nabu")).toBe("task.progress.uploading");
    expect(progressText(t, "Starting the agent in Nabu")).toBe("task.progress.starting");
    expect(progressText(t, "Fixing the tests")).toBe("Fixing the tests");
  });
});

// FTR.HMR.DEV-0004 qa PRT-05: the update action of a service PR is needed only for conflicts or failed checks.
describe("the PR update action", () => {
  it("offers no action for a green or pending open PR", () => {
    expect(updatePRAction({ state: "open", mergeable: true, ciStatus: "success" })).toBe("none");
    expect(updatePRAction({ state: "open", mergeable: true, ciStatus: "pending" })).toBe("none");
    expect(updatePRAction({ state: "open", mergeable: true, ciStatus: "none" })).toBe("none");
    expect(updatePRAction({ state: "merged", mergeable: false, ciStatus: "failure" })).toBe("none");
  });
  it("asks for conflict resolution first, then updates for failed checks", () => {
    expect(updatePRAction({ state: "open", mergeable: false, ciStatus: "success" })).toBe("conflict");
    expect(updatePRAction({ state: "open", mergeable: false, ciStatus: "failure" })).toBe("conflict");
    expect(updatePRAction({ state: "open", mergeable: true, ciStatus: "failure" })).toBe("checks");
  });
});

// FTR.HMR.DEV-0004 qa WRN-02: the end of the output of the check without the colours of the terminal.
describe("the output of a check", () => {
  it("drops escape sequences, also those whose ESC was lost", () => {
    expect(plainOutput("\u001b[32m✓\u001b[39m ok\n\ufffd[2m Tests \ufffd[22m \ufffd[1m\ufffd[32m132 passed")).toBe("✓ ok\n Tests  132 passed");
  });
});
