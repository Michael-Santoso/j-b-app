import { AppShell } from "../../components/app-shell";
import { CaptureCard } from "../../components/capture-card";
import { PageHeader } from "../../components/page-header";
import { getDashboardData } from "../../lib/dashboard-data";

export default function CapturesPage() {
  const { jobs, reviewQueue, captureCount } = getDashboardData();
  const captures = jobs.flatMap((job) => job.application.captures.map((capture) => ({ job, capture })));

  return (
    <AppShell jobs={jobs} reviewQueue={reviewQueue} captureCount={captureCount}>
      <PageHeader
        eyebrow="Captures"
        title="Captured evidence"
        description="Browse screenshots and HTML-backed records created from the browser extension whenever you save an application event."
      />
      <div className="panel section-panel">
        <div className="section-header">
          <div>
            <h2>Saved captures</h2>
            <p className="section-subtitle">Every screenshot is linked back to its originating job record.</p>
          </div>
        </div>
        <div className="capture-list">
          {captures.length === 0 ? (
            <div className="empty">No captures yet. Use the extension to create the first evidence record.</div>
          ) : (
            captures.map(({ job, capture }) => (
              <CaptureCard key={capture.id} job={job} capture={capture} />
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
