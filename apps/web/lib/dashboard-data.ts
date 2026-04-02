import { jobRepository } from "@job-helper/storage";

export function getDashboardData() {
  const jobs = jobRepository.listJobs();
  const reviewQueue = jobRepository.listReviewQueue();
  const captureCount = jobs.reduce((sum, job) => sum + job.application.captures.length, 0);
  const appliedCount = jobs.filter((job) => job.application.status === "applied").length;

  return {
    jobs,
    reviewQueue,
    captureCount,
    appliedCount,
  };
}
