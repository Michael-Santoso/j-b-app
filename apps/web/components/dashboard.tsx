import type { JobPosting } from "@job-helper/shared";

type DashboardProps = {
  jobs: JobPosting[];
};

export function Dashboard({ jobs }: DashboardProps) {
  const appliedCount = jobs.filter((job) => job.application.status === "applied").length;
  const reviewCount = jobs.filter((job) => job.reviewRequired).length;
  const captureCount = jobs.reduce((sum, job) => sum + job.application.captures.length, 0);
  const sourceCount = new Set(jobs.map((job) => job.sourceSite).filter(Boolean)).size;

  return (
    <>
      <div className="panel stat-card">
        <p>Tracked jobs</p>
        <h2>{jobs.length}</h2>
        <span className="muted">All captured records currently stored in the dashboard.</span>
      </div>
      <div className="panel stat-card">
        <p>Applied</p>
        <h2>{appliedCount}</h2>
        <span className="muted">Records already marked applied from extension captures.</span>
      </div>
      <div className="panel stat-card">
        <p>Review queue</p>
        <h2>{reviewCount}</h2>
        <span className="muted">Items with incomplete extracted metadata that need confirmation.</span>
      </div>
      <div className="panel stat-card">
        <p>Sources</p>
        <h2>{sourceCount}</h2>
        <span className="muted">Distinct source sites represented in the captured pipeline.</span>
      </div>
      <div className="panel stat-card">
        <p>Captures saved</p>
        <h2>{captureCount}</h2>
        <span className="muted">Screenshots and HTML snapshots attached to job records.</span>
      </div>
    </>
  );
}
