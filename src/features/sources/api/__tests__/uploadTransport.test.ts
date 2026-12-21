/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
jest.mock("../../../../store/authStore", () => ({
  useAuthStore: { getState: jest.fn(() => ({})) },
}));
jest.mock("../../../../services/api/tokenStorage", () => ({
  getAccessToken: jest.fn().mockResolvedValue(null),
  getRefreshToken: jest.fn().mockResolvedValue(null),
  saveTokens: jest.fn(),
  clearTokens: jest.fn(),
}));
jest.mock("../../../../services/auth/sessionCleanup", () => ({
  getSessionGeneration: jest.fn(() => 0),
  bumpSessionGeneration: jest.fn(),
  clearLocalSession: jest.fn(),
}));

import type { InternalAxiosRequestConfig } from "axios";

import { apiClient } from "../../../../services/api/apiClient";
import { backendDataEnvelope } from "../../../../test/backendEnvelopes";
import { uploadStudentSource } from "../sourcesApi";

// Captures what real axios would hand to the network layer after its own
// request transforms, without opening a socket.
let sent: InternalAxiosRequestConfig | undefined;
beforeEach(() => {
  sent = undefined;
  apiClient.defaults.adapter = async (config) => {
    sent = config;
    return { data: backendDataEnvelope({ id: 1 }), status: 201, statusText: "Created", headers: {}, config };
  };
});

// A React Native file part, as produced by expo-document-picker.
const file = { uri: "file:///data/user/0/com.baraq.app/cache/lecture.pdf", name: "lecture.pdf", type: "application/pdf" };

describe("source upload transport (F-03)", () => {
  it("shows the problem: a FormData posted with the default JSON header is serialized to JSON", async () => {
    const form = new FormData();
    form.append("title", "Physics");
    form.append("file", file as unknown as Blob);

    await apiClient.post("/x", form);

    expect(typeof sent?.data).toBe("string");
    expect(String(sent?.headers.get("Content-Type"))).toContain("application/json");
  });

  it("uploadStudentSource sends a multipart FormData body, not JSON", async () => {
    await uploadStudentSource({ title: "Physics", file } as never);

    expect(sent?.data).toBeInstanceOf(FormData);
    expect(String(sent?.headers.get("Content-Type"))).toContain("multipart/form-data");
    expect(String(sent?.headers.get("Content-Type"))).not.toContain("application/json");
  });

  it("keeps the file part and the text fields", async () => {
    await uploadStudentSource({ title: "Physics", description: " notes ", subject: 3, collection: 9, file } as never);

    const form = sent?.data as FormData & { get?: (name: string) => unknown; has?: (name: string) => boolean };
    const entries = new Map<string, unknown>();
    // React Native's FormData exposes its parts through getParts(); Node/web FormData through entries().
    const parts = (form as unknown as { getParts?: () => { fieldName: string; string?: string }[] }).getParts?.();
    if (parts) {
      parts.forEach((p) => entries.set(p.fieldName, p));
      expect(entries.has("file")).toBe(true);
      expect(entries.get("title")).toMatchObject({ string: "Physics" });
    } else {
      expect(form.get?.("title")).toBe("Physics");
      expect(form.get?.("description")).toBe("notes");
      expect(form.get?.("subject")).toBe("3");
      expect(form.get?.("collection")).toBe("9");
      expect(form.has?.("file")).toBe(true);
    }
  });

  it("sends the project public id the backend requires (F-51) and omits it when absent", async () => {
    const field = async (payload: Record<string, unknown>, name: string) => {
      await uploadStudentSource({ title: "Physics", file, ...payload } as never);
      const form = sent?.data as FormData & { get?: (n: string) => unknown };
      const parts = (form as unknown as { getParts?: () => { fieldName: string; string?: string }[] }).getParts?.();
      return parts ? parts.find((p) => p.fieldName === name)?.string : form.get?.(name);
    };

    expect(await field({ project: "proj-public-id" }, "project")).toBe("proj-public-id");
    expect(await field({}, "project")).toBeFalsy();
  });
});
