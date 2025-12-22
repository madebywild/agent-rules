// src/providers/windsurf.js
import path from "node:path";
import fs from "node:fs/promises";
import matter from "gray-matter";
import { clearDir, ensureDir } from "../utils.js";

/**
 * Provider for Windsurf AI rules format
 * @implements {import("../types.js").RuleProvider}
 */
export class WindsurfProvider {
  /**
   * @param {string | undefined} baseOutputDir - Optional base directory to contain provider outputs
   */
  constructor(baseOutputDir) {
    this.#outDir = path.resolve(baseOutputDir ?? ".", ".windsurf/rules");
  }
  /**
   * @readonly
   * @type {string}
   */
  id = "windsurf";

  /**
   * @private
   * @type {string}
   */
  #outDir;

  /**
   * Prepare output directory, clear old artifacts
   * @returns {Promise<void>}
   */
  async init() {
    await clearDir(this.#outDir);
    await ensureDir(this.#outDir);
  }

  /**
   * Convert one rule file to Windsurf format
   * @param {import("../types.js").RuleFileInput} file - Input file data (only uses filename and content)
   * @returns {Promise<void>}
   */
  async handle({ filename, frontMatter, content }) {
    const outFile = path.join(this.#outDir, filename);

    const yaml = { ...frontMatter, ...(frontMatter.windsurf ?? {}) };
    const retrievalStrategy = yaml["retrieval-strategy"] ?? (yaml.alwaysApply ? "always" : undefined);
    let trigger = yaml.trigger;
    if (trigger === undefined) {
      if (retrievalStrategy === "always") {
        trigger = "always_on";
      } else if (retrievalStrategy !== undefined) {
        trigger = retrievalStrategy;
      }
    }

    const trimmedContent = content.trimStart() + "\n";

    if (trigger === undefined) {
      await fs.writeFile(outFile, trimmedContent, "utf8");
      return;
    }

    await fs.writeFile(outFile, matter.stringify(trimmedContent, { trigger }), "utf8");
  }

  /**
   * Optional final step (no additional processing needed for Windsurf)
   * @returns {Promise<void>}
   */
  async finish() {}
}
