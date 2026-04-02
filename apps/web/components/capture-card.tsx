import type { JobPosting, PageCaptureRecord } from "@job-helper/shared";

export function CaptureCard({ job, capture }: { job: JobPosting; capture: PageCaptureRecord }) {
  return (
    <article className="capture-card">
      <div className="capture-header">
        <div>
          <h4>{job.title}</h4>
          <p className="muted">
            {job.company}
            {job.sourceSite ? ` · ${job.sourceSite}` : ""}
          </p>
        </div>
        <span className={`status ${job.application.status}`}>{job.application.status}</span>
      </div>
      <div className="meta-row">
        <span className="pill">{new Date(capture.capturedAt).toLocaleString()}</span>
        <span className="pill">{capture.url}</span>
      </div>
      <img src={capture.screenshotDataUrl} alt={`Capture for ${job.title}`} />
    </article>
  );
}
