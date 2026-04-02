import {
  buildJobFingerprint,
  type CaptureSubmission,
  type IngestResponse,
  type JobPosting,
  guessNeedsReview,
} from "@job-helper/shared";

function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export class InMemoryJobRepository {
  private jobs = new Map<string, JobPosting>();

  ingest(submission: CaptureSubmission): IngestResponse {
    const normalizedUrl = submission.suggestions.applicationUrl ?? submission.page.url;
    const fingerprint = buildJobFingerprint({
      applicationUrl: normalizedUrl,
      title: submission.suggestions.title ?? submission.page.title,
      company: submission.suggestions.company,
    });
    const now = new Date().toISOString();
    const existing = this.jobs.get(fingerprint);

    if (existing) {
      const nextCapture = {
        id: createId("capture"),
        title: submission.page.title,
        url: submission.page.url,
        htmlSnapshot: submission.page.htmlSnapshot,
        screenshotDataUrl: submission.page.screenshotDataUrl,
        capturedAt: submission.page.capturedAt,
      };

      const updated: JobPosting = {
        ...existing,
        company: submission.suggestions.company ?? existing.company,
        title: submission.suggestions.title ?? existing.title,
        location: submission.suggestions.location ?? existing.location,
        sourceSite: submission.suggestions.sourceSite ?? existing.sourceSite,
        updatedAt: now,
        lastCaptureAt: submission.page.capturedAt,
        reviewRequired: existing.reviewRequired || guessNeedsReview(submission.suggestions),
        application: {
          ...existing.application,
          status: submission.autoMarkApplied ? "applied" : existing.application.status,
          appliedAt: submission.autoMarkApplied
            ? existing.application.appliedAt ?? submission.page.capturedAt
            : existing.application.appliedAt,
          notes: submission.notes ?? existing.application.notes,
          captures: [nextCapture, ...existing.application.captures],
        },
      };

      this.jobs.set(fingerprint, updated);
      return { job: updated, deduped: true };
    }

    const created: JobPosting = {
      id: createId("job"),
      company: submission.suggestions.company ?? "Needs review",
      title: submission.suggestions.title ?? submission.page.title,
      location: submission.suggestions.location,
      sourceSite: submission.suggestions.sourceSite,
      applicationUrl: normalizedUrl,
      createdAt: now,
      updatedAt: now,
      lastCaptureAt: submission.page.capturedAt,
      reviewRequired: guessNeedsReview(submission.suggestions),
      application: {
        id: createId("application"),
        status: submission.autoMarkApplied ? "applied" : "saved",
        notes: submission.notes,
        appliedAt: submission.autoMarkApplied ? submission.page.capturedAt : undefined,
        captures: [
          {
            id: createId("capture"),
            title: submission.page.title,
            url: submission.page.url,
            htmlSnapshot: submission.page.htmlSnapshot,
            screenshotDataUrl: submission.page.screenshotDataUrl,
            capturedAt: submission.page.capturedAt,
          },
        ],
      },
    };

    this.jobs.set(fingerprint, created);
    return { job: created, deduped: false };
  }

  listJobs(): JobPosting[] {
    return Array.from(this.jobs.values()).sort((a, b) => b.lastCaptureAt.localeCompare(a.lastCaptureAt));
  }

  listReviewQueue(): JobPosting[] {
    return this.listJobs().filter((job) => job.reviewRequired);
  }

  updateStatus(jobId: string, status: JobPosting["application"]["status"]): JobPosting | undefined {
    const entry = Array.from(this.jobs.entries()).find(([, job]) => job.id === jobId);
    if (!entry) {
      return undefined;
    }

    const [fingerprint, job] = entry;
    const updated: JobPosting = {
      ...job,
      updatedAt: new Date().toISOString(),
      application: {
        ...job.application,
        status,
        appliedAt: status === "applied" ? job.application.appliedAt ?? new Date().toISOString() : job.application.appliedAt,
      },
    };
    this.jobs.set(fingerprint, updated);
    return updated;
  }

  reset() {
    this.jobs.clear();
  }
}

declare global {
  var __jobHelperRepository: InMemoryJobRepository | undefined;
}

export const jobRepository = globalThis.__jobHelperRepository ?? new InMemoryJobRepository();

if (!globalThis.__jobHelperRepository) {
  globalThis.__jobHelperRepository = jobRepository;
}
