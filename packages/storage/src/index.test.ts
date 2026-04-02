import { describe, expect, it } from "vitest";
import { jobRepository } from "./index";

describe("jobRepository", () => {
  it("dedupes repeated captures for the same application", () => {
    jobRepository.reset();

    const first = jobRepository.ingest({
      page: {
        url: "https://jobs.example.com/designer",
        title: "Designer",
        htmlSnapshot: "<html></html>",
        screenshotDataUrl: "data:image/png;base64,abc",
        capturedAt: "2026-04-01T10:00:00.000Z",
      },
      suggestions: {
        company: "Acme",
        title: "Designer",
        applicationUrl: "https://jobs.example.com/designer",
      },
      autoMarkApplied: true,
    });

    const second = jobRepository.ingest({
      page: {
        url: "https://jobs.example.com/designer",
        title: "Designer",
        htmlSnapshot: "<html></html>",
        screenshotDataUrl: "data:image/png;base64,def",
        capturedAt: "2026-04-01T10:10:00.000Z",
      },
      suggestions: {
        company: "Acme",
        title: "Designer",
        applicationUrl: "https://jobs.example.com/designer",
      },
      autoMarkApplied: true,
    });

    expect(first.deduped).toBe(false);
    expect(second.deduped).toBe(true);
    expect(second.job.application.captures).toHaveLength(2);
  });
});
