import { NextResponse } from "next/server";
import { jobRepository } from "@job-helper/storage";

export async function GET() {
  return NextResponse.json({ jobs: jobRepository.listJobs() });
}
