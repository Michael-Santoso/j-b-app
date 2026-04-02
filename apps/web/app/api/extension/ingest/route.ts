import { captureSubmissionSchema, ingestResponseSchema } from "@job-helper/shared";
import { jobRepository } from "@job-helper/storage";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = captureSubmissionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid capture payload",
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const result = jobRepository.ingest(parsed.data);
  return NextResponse.json(ingestResponseSchema.parse(result), { status: 201 });
}
