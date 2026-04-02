import type { JobPosting } from "@job-helper/shared";

export function JobCard({ job }: { job: JobPosting }) {
  const latestCapture = job.application.captures[0];

  return (
    <article className="job-card">
      <div className="job-header">
        <div>
          <h3>{job.title}</h3>
          <p className="muted">
            {job.company}
            {job.location ? ` · ${job.location}` : ""}
          </p>
        </div>
        <span className={`status ${job.application.status}`}>{job.application.status}</span>
      </div>
      <div className="meta-row">
        {job.sourceSite ? <span className="pill">{job.sourceSite}</span> : null}
        <span className="pill">{new Date(job.lastCaptureAt).toLocaleString()}</span>
        {job.reviewRequired ? <span className="pill review-badge">Needs review</span> : null}
      </div>
      <p className="muted" style={{ marginTop: 12 }}>
        <a href={job.applicationUrl} target="_blank" rel="noreferrer">
          {job.applicationUrl}
        </a>
      </p>
      {latestCapture ? (
        <div className="capture-list">
          <div className="capture-card">
            <div className="capture-header">
              <strong>Latest captured page</strong>
              <span className="muted">{new Date(latestCapture.capturedAt).toLocaleString()}</span>
            </div>
            <p className="muted">{latestCapture.title}</p>
            <img src={latestCapture.screenshotDataUrl} alt={`Screenshot for ${job.title}`} />
          </div>
        </div>
      ) : null}
    </article>
  );
}
