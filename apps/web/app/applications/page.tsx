import { AppShell } from "../../components/app-shell";
import { JobCard } from "../../components/job-card";
import { PageHeader } from "../../components/page-header";
import { getDashboardData } from "../../lib/dashboard-data";

export default function ApplicationsPage() {
  const { jobs, reviewQueue, captureCount, appliedCount } = getDashboardData();

  return (
    <AppShell jobs={jobs} reviewQueue={reviewQueue} captureCount={captureCount}>
      <PageHeader
        eyebrow="Applications"
        title="Application records"
        description="Review the jobs currently tracked in the system, with their latest captured evidence and current application status."
      />
      <div className="panel section-panel">
        <div className="section-header">
          <div>
            <h2>Tracked applications</h2>
            <p className="section-subtitle">
              {appliedCount} applied job{appliedCount === 1 ? "" : "s"} captured so far.
            </p>
          </div>
        </div>
        <div className="job-grid">
          {jobs.length === 0 ? (
            <div className="empty">
              No application captures yet. Open a job page, use the extension popup, and the record will appear
              here.
            </div>
          ) : (
            jobs.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>
      </div>
    </AppShell>
  );
}
