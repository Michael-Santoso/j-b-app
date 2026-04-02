import type { JobPosting } from "@job-helper/shared";

export function ReviewQueue({ jobs }: { jobs: JobPosting[] }) {
  return (
    <div className="panel section-panel">
      <div className="section-header">
        <div>
          <h2>Review queue</h2>
          <p className="section-subtitle">Records that need a quick metadata check before they are trusted.</p>
        </div>
      </div>
      <div className="review-grid">
        {jobs.length === 0 ? (
          <div className="empty">No uncertain captures yet.</div>
        ) : (
          jobs.map((job) => (
            <div key={job.id} className="review-card">
              <h3>{job.title}</h3>
              <p className="muted">
                {job.company}
                {job.location ? ` · ${job.location}` : ""}
              </p>
              <p className="muted">
                Missing or low-confidence fields were detected during capture. Review this record before
                using it for outreach or analytics.
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
