import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { makeTestDir } from "./helpers/fs.js";
import { CopilotProvider } from "../src/providers/copilot.js";

test("CopilotProvider avoids extra blank lines before the first section", async t => {
  const tmp = await makeTestDir(t, "copilot");
  const provider = new CopilotProvider(tmp);

  await provider.init();
  await provider.handle({
    filename: "rule.md",
    frontMatter: { description: "Most essential information for any task." },
    content: "Rule body",
  });
  await provider.finish();

  const outFile = path.join(tmp, ".github/copilot-instructions.md");
  const content = await fs.readFile(outFile, "utf8");

  const expected =
    "# Copilot Repository Instructions\n\n## Most essential information for any task.\n\nRule body\n";

  assert.equal(content, expected);
});
