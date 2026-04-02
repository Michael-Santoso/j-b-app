import { AppShell } from "../components/app-shell";
import { Dashboard } from "../components/dashboard";
import { JobCard } from "../components/job-card";
import { PageHeader } from "../components/page-header";
import { ReviewQueue } from "../components/review-queue";
import { jobRepository } from "@job-helper/storage";

export default function HomePage() {
  const jobs = jobRepository.listJobs();
  const reviewQueue = jobRepository.listReviewQueue();
  const captureCount = jobs.reduce((sum, job) => sum + job.application.captures.length, 0);

  return (
    <AppShell jobs={jobs} reviewQueue={reviewQueue} captureCount={captureCount}>
      <PageHeader
        eyebrow="Operations dashboard"
        title="Application capture dashboard"
        description="Manage incoming extension captures, keep applied records accurate, and review uncertain job metadata before it reaches the rest of your workflow."
      />

      <div className="overview-grid">
        <Dashboard jobs={jobs} />
      </div>

      <div className="layout-grid">
        <div className="panel section-panel">
          <div className="section-header">
            <div>
              <h2>Tracked applications</h2>
              <p className="section-subtitle">Latest jobs recorded from the browser extension.</p>
            </div>
          </div>
          <div className="job-grid">
            {jobs.length === 0 ? (
              <div className="empty">
                No application captures yet. Open a job page, use the extension popup, and the record will
                appear here.
              </div>
            ) : (
              jobs.slice(0, 3).map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>
        </div>

        <ReviewQueue jobs={reviewQueue} />
      </div>
    </AppShell>
  );
}
