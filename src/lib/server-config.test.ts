import { afterEach, describe, expect, it } from "vitest";
import { getServerConfigError } from "./server-config";

const variableNames = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "OTP_PEPPER"] as const;
const originalValues = Object.fromEntries(variableNames.map((name) => [name, process.env[name]]));

function setValidConfig() {
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = `sb_secret_${"s".repeat(32)}`;
  process.env.OTP_PEPPER = "p".repeat(64);
}

afterEach(() => {
  for (const name of variableNames) {
    const original = originalValues[name];
    if (original === undefined) delete process.env[name];
    else process.env[name] = original;
  }
});

describe("server configuration", () => {
  it("reports missing production variables", () => {
    for (const name of variableNames) delete process.env[name];
    expect(getServerConfigError()).toContain("SUPABASE_URL");
  });

  it("rejects sample peppers and browser publishable keys", () => {
    setValidConfig();
    process.env.OTP_PEPPER = "YOUR-RANDOM-PEPPER";
    expect(getServerConfigError()).toContain("OTP_PEPPER");

    setValidConfig();
    process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_publishable_example";
    expect(getServerConfigError()).toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("accepts a configured server-only setup", () => {
    setValidConfig();
    expect(getServerConfigError()).toBeNull();
  });
});
