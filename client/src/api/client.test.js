import { describe, it, expect, vi, afterEach } from "vitest";
import api, { getErrorMessage } from "./client.js";

const originalAdapter = api.defaults.adapter;

afterEach(() => {
  api.defaults.adapter = originalAdapter;
});

describe("api client", () => {
  it("attaches the bearer token from localStorage", async () => {
    localStorage.setItem("iq_token", "abc");
    let captured;
    api.defaults.adapter = async (config) => {
      captured = config;
      return { data: [], status: 200, statusText: "OK", headers: {}, config };
    };
    await api.get("/incidents");
    expect(captured.headers.Authorization).toBe("Bearer abc");
  });

  it("dispatches iq:unauthorized on 401 responses except the login request", async () => {
    const listener = vi.fn();
    window.addEventListener("iq:unauthorized", listener);
    api.defaults.adapter = async (config) => {
      throw Object.assign(new Error("Request failed"), {
        config,
        response: { status: 401, data: { message: "Authentication required" } },
      });
    };

    await expect(api.get("/incidents")).rejects.toThrow();
    expect(listener).toHaveBeenCalledTimes(1);

    await expect(api.post("/auth/login", {})).rejects.toThrow();
    expect(listener).toHaveBeenCalledTimes(1);

    window.removeEventListener("iq:unauthorized", listener);
  });

  it("extracts server error messages with a fallback", () => {
    expect(
      getErrorMessage({ response: { data: { message: "Nope" } } }, "Fallback")
    ).toBe("Nope");
    expect(getErrorMessage({}, "Fallback")).toBe("Fallback");
    expect(getErrorMessage(null)).toBe("Something went wrong");
  });
});
