import { describe, expect, it } from "vitest";
import { buildJobFingerprint, extractJobSuggestionsFromDocument, guessNeedsReview } from "./index";

describe("shared helpers", () => {
  it("builds a stable fingerprint", () => {
    expect(
      buildJobFingerprint({
        applicationUrl: "https://jobs.example.com/roles/1",
        company: "Acme",
        title: "Designer",
      }),
    ).toBe("acme::designer::https://jobs.example.com/roles/1");
  });

  it("flags partial suggestions for review", () => {
    expect(
      guessNeedsReview({
        title: "Designer",
        applicationUrl: "https://jobs.example.com/roles/1",
      }),
    ).toBe(true);
  });

  it("extracts likely job metadata from the page", () => {
    document.body.innerHTML = `
      <main>
        <h1>Senior Product Designer</h1>
        <div data-company>Acme Labs</div>
        <div data-location>Singapore</div>
      </main>
    `;
    document.title = "Senior Product Designer";

    const result = extractJobSuggestionsFromDocument(document, "https://careers.acme.com/jobs/1");

    expect(result.title).toBe("Senior Product Designer");
    expect(result.company).toBe("Acme Labs");
    expect(result.location).toBe("Singapore");
    expect(result.applicationUrl).toBe("https://careers.acme.com/jobs/1");
  });
});
