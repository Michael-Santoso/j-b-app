import { AppShell } from "../../components/app-shell";
import { PageHeader } from "../../components/page-header";
import { ReviewQueue } from "../../components/review-queue";
import { getDashboardData } from "../../lib/dashboard-data";

export default function ReviewQueuePage() {
  const { jobs, reviewQueue, captureCount } = getDashboardData();

  return (
    <AppShell jobs={jobs} reviewQueue={reviewQueue} captureCount={captureCount}>
      <PageHeader
        eyebrow="Review Queue"
        title="Metadata review"
        description="Inspect captured jobs that were missing key fields or had lower-confidence extraction signals during ingestion."
      />
      <ReviewQueue jobs={reviewQueue} />
    </AppShell>
  );
}
