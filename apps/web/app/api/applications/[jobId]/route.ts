import { applicationStatusSchema } from "@job-helper/shared";
import { jobRepository } from "@job-helper/storage";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await context.params;
  const body = await request.json();
  const parsed = applicationStatusSchema.safeParse(body.status);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updated = jobRepository.updateStatus(jobId, parsed.data);

  if (!updated) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json({ job: updated });
}
