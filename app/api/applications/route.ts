import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/applications
 * Fetches applications based on query parameters.
 * A company can fetch applications for a specific job seeker.
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const company = await prisma.company.findUnique({ where: { userId: session.user.id } });
    if (!company) {
        return NextResponse.json({ message: "Company profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const jobSeekerUserId = searchParams.get("jobSeekerId");

    if (!jobSeekerUserId) {
        return NextResponse.json({ message: "jobSeekerId is required" }, { status: 400 });
    }

    const applications = await prisma.application.findMany({
      where: { companyId: company.id, jobSeeker: { userId: jobSeekerUserId } },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("[APPLICATIONS_GET]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}