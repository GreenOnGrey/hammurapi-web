// The texts of a code task that the core gives in English: the warnings of its result and the output of its check.

import type { PRDTO } from "../api/types";

type T = (k: string, o?: Record<string, unknown>) => string;

/** What the service card can do with its open PR (FTR.HMR.DEV-0004 R2): resolve conflicts before updating branches. */
export function updatePRAction(pr: Pick<PRDTO, "state" | "mergeable" | "ciStatus">): "none" | "conflict" | "checks" {
  if (pr.state !== "open") return "none";
  if (pr.mergeable === false) return "conflict";
  if (pr.ciStatus === "failure") return "checks";
  return "none";
}

/** The warnings of the result of a task (FTR.HMR.CMN-0008 R17, R20, FTR.HMR.DEV-0004 R16), by the English text of the
 * core; an unknown one is shown as it came. */
const WARNINGS: { prefix: string; key: string; files?: boolean }[] = [
  { prefix: "The agent changed existing tests or CI files: ", key: "task.warning.protected", files: true },
  { prefix: "The agent changed the dependencies, the PR needs a review by a person: ", key: "task.warning.dependencies", files: true },
  { prefix: "The agent was stopped: it kept repeating the same action with no result.", key: "task.warning.stalled" },
];

export function warningText(t: T, w: string): string {
  for (const x of WARNINGS) {
    if (x.files ? w.startsWith(x.prefix) : w === x.prefix) return t(x.key, { files: w.slice(x.prefix.length) });
  }
  return w;
}

/** The preparation phases of a code task before the Nabu run exists (FTR.HMR.DEV-0004 R8), by the English text of the
 * core; an unknown or agent-reported progress is shown as it came. */
const PROGRESS: Record<string, string> = {
  "Reading the PR and its failed checks": "task.progress.readingPr",
  "Merging the default branch into the PR": "task.progress.merging",
  "Preparing the working copy": "task.progress.preparing",
  "Uploading the working copy to Nabu": "task.progress.uploading",
  "Starting the agent in Nabu": "task.progress.starting",
};

export function progressText(t: T, p: string): string {
  const key = PROGRESS[p];
  return key ? t(key) : p;
}

// eslint-disable-next-line no-control-regex
const ANSI = /(?:\u001b|\ufffd)\[[0-9;?]*[ -/]*[@-~]/g;

/** The output of a check without the colours of the terminal: escape sequences, and the bytes they lost on the way. */
export function plainOutput(s: string): string {
  return s.replace(ANSI, "").replace(/\ufffd/g, "");
}
