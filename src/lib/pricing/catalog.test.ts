import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MODELS, PROVIDERS, modelsForProvider } from "./models";
import { TASK_TYPES, TIERS } from "./tiers";

const root = path.resolve(__dirname, "../../..");
const pricingDoc = readFileSync(path.join(root, "PRICING_SOURCES.md"), "utf8");
const tiersDoc = readFileSync(path.join(root, "MODEL_TIERS.md"), "utf8");

describe("price catalog", () => {
  it("covers six providers with a flagship, mid and small model each (DeepSeek and Groq have no mid model)", () => {
    expect(PROVIDERS).toHaveLength(6);
    for (const p of PROVIDERS) {
      const classes = new Set(modelsForProvider(p).map((m) => m.class));
      expect(classes.has("flagship")).toBe(true);
      expect(classes.has("small")).toBe(true);
      if (p !== "deepseek" && p !== "anthropic" && p !== "groq") expect(classes.has("mid")).toBe(true);
    }
  });

  it("documents every model's source URL and tier, so docs cannot drift from the engine", () => {
    for (const m of MODELS) {
      expect(pricingDoc, `${m.id} missing from PRICING_SOURCES.md`).toContain(`\`${m.id}\``);
      expect(pricingDoc).toContain(m.sourceUrl);
      expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(tiersDoc, `${m.name} missing from MODEL_TIERS.md`).toContain(m.name);
      for (const t of TASK_TYPES) expect([1, 2, 3, 4]).toContain(TIERS[m.id]?.[t]);
    }
  });

  it("has sane prices: output never cheaper than input, cache read cheaper than input", () => {
    for (const m of MODELS) {
      expect(m.outputPerM).toBeGreaterThanOrEqual(m.inputPerM);
      if (m.cachedInputPerM !== undefined) expect(m.cachedInputPerM).toBeLessThan(m.inputPerM);
    }
  });
});
