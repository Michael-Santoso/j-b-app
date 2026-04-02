import { z } from "zod";

export const applicationStatusSchema = z.enum([
  "saved",
  "applying",
  "applied",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
]);

export const jobFieldSuggestionsSchema = z.object({
  company: z.string().trim().min(1).optional(),
  title: z.string().trim().min(1).optional(),
  location: z.string().trim().min(1).optional(),
  sourceSite: z.string().trim().min(1).optional(),
  applicationUrl: z.string().trim().url().optional(),
});

export const pageCaptureSchema = z.object({
  url: z.string().trim().url(),
  title: z.string().trim().min(1),
  htmlSnapshot: z.string().trim().min(1),
  screenshotDataUrl: z.string().trim().startsWith("data:image/"),
  capturedAt: z.string().datetime(),
});

export const captureSubmissionSchema = z.object({
  page: pageCaptureSchema,
  suggestions: jobFieldSuggestionsSchema,
  autoMarkApplied: z.boolean().default(true),
  notes: z.string().trim().max(500).optional(),
});

export const pageCaptureRecordSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.string().url(),
  htmlSnapshot: z.string(),
  screenshotDataUrl: z.string(),
  capturedAt: z.string().datetime(),
});

export const applicationRecordSchema = z.object({
  id: z.string(),
  status: applicationStatusSchema,
  notes: z.string().optional(),
  appliedAt: z.string().datetime().optional(),
  captures: z.array(pageCaptureRecordSchema),
});

export const jobPostingSchema = z.object({
  id: z.string(),
  company: z.string().min(1),
  title: z.string().min(1),
  location: z.string().optional(),
  sourceSite: z.string().optional(),
  applicationUrl: z.string().url(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  lastCaptureAt: z.string().datetime(),
  reviewRequired: z.boolean(),
  application: applicationRecordSchema,
});

export const ingestResponseSchema = z.object({
  job: jobPostingSchema,
  deduped: z.boolean(),
});

export type ApplicationStatus = z.infer<typeof applicationStatusSchema>;
export type JobFieldSuggestions = z.infer<typeof jobFieldSuggestionsSchema>;
export type PageCapture = z.infer<typeof pageCaptureSchema>;
export type CaptureSubmission = z.infer<typeof captureSubmissionSchema>;
export type PageCaptureRecord = z.infer<typeof pageCaptureRecordSchema>;
export type ApplicationRecord = z.infer<typeof applicationRecordSchema>;
export type JobPosting = z.infer<typeof jobPostingSchema>;
export type IngestResponse = z.infer<typeof ingestResponseSchema>;

const META_NAME_MAP: Record<string, keyof JobFieldSuggestions> = {
  "og:site_name": "sourceSite",
  "twitter:site": "sourceSite",
};

function normalizeWhitespace(value: string | null | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > 0 ? normalized : undefined;
}

function pickTitle(doc: Document): string | undefined {
  const selectors = ["[data-job-title]", "h1", "main h1", "[role='main'] h1"];

  for (const selector of selectors) {
    const text = normalizeWhitespace(doc.querySelector(selector)?.textContent);
    if (text) {
      return text;
    }
  }

  return normalizeWhitespace(doc.title);
}

function pickCompany(doc: Document): string | undefined {
  const selectors = [
    "[data-company]",
    "[data-testid='company-name']",
    ".company",
    ".job-company",
    "[class*='company']",
  ];

  for (const selector of selectors) {
    const text = normalizeWhitespace(doc.querySelector(selector)?.textContent);
    if (text) {
      return text;
    }
  }

  return undefined;
}

function pickLocation(doc: Document): string | undefined {
  const selectors = [
    "[data-location]",
    "[data-testid='job-location']",
    ".location",
    ".job-location",
    "[class*='location']",
  ];

  for (const selector of selectors) {
    const text = normalizeWhitespace(doc.querySelector(selector)?.textContent);
    if (text) {
      return text;
    }
  }

  return undefined;
}

function pickMeta(doc: Document): Partial<JobFieldSuggestions> {
  const suggestions: Partial<JobFieldSuggestions> = {};

  doc.querySelectorAll("meta[property], meta[name]").forEach((tag) => {
    const key = tag.getAttribute("property") ?? tag.getAttribute("name");
    const content = normalizeWhitespace(tag.getAttribute("content"));

    if (!key || !content) {
      return;
    }

    const mapped = META_NAME_MAP[key];
    if (mapped) {
      suggestions[mapped] = content;
    }
  });

  return suggestions;
}

export function extractJobSuggestionsFromDocument(doc: Document, url: string): JobFieldSuggestions {
  const sourceSite = normalizeWhitespace(new URL(url).hostname.replace(/^www\./, ""));

  return {
    ...pickMeta(doc),
    title: pickTitle(doc),
    company: pickCompany(doc),
    location: pickLocation(doc),
    sourceSite,
    applicationUrl: url,
  };
}

export function buildHtmlSnapshot(doc: Document): string {
  return doc.documentElement.outerHTML.slice(0, 250_000);
}

export function guessNeedsReview(suggestions: JobFieldSuggestions): boolean {
  const requiredFields = [suggestions.company, suggestions.title, suggestions.applicationUrl];
  return requiredFields.some((value) => !value);
}

export function buildJobFingerprint(input: {
  applicationUrl: string;
  title?: string;
  company?: string;
}): string {
  const url = input.applicationUrl.toLowerCase().trim();
  const title = (input.title ?? "unknown-title").toLowerCase().trim();
  const company = (input.company ?? "unknown-company").toLowerCase().trim();
  return `${company}::${title}::${url}`;
}
