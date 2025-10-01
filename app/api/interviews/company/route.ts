import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/interviews
 * Fetches interviews for the logged-in user.
 * - For a COMPANY, it returns all interviews they have scheduled.
 * - For a JOB_SEEKER, it returns all interviews they are a part of.
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let interviews;
    if (session.user.role === "COMPANY") {
      const company = await prisma.company.findUnique({ where: { userId: session.user.id } });
      if (!company) return NextResponse.json({ message: "Company profile not found" }, { status: 404 });
      
      interviews = await prisma.interview.findMany({
        where: { companyId: company.id },
        include: { jobSeeker: { include: { user: true } }, application: { include: { job: true } } },
        orderBy: { scheduledAt: "asc" },
      });
    } else if (session.user.role === "JOB_SEEKER") {
      const jobSeeker = await prisma.jobSeeker.findUnique({ where: { userId: session.user.id } });
      if (!jobSeeker) return NextResponse.json({ message: "Job seeker profile not found" }, { status: 404 });

      interviews = await prisma.interview.findMany({
        where: { jobSeekerId: jobSeeker.id },
        include: { company: true, application: { include: { job: true } } },
        orderBy: { scheduledAt: "asc" },
      });
    } else {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(interviews);
  } catch (error) {
    console.error("[INTERVIEWS_GET]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

/**
 * POST /api/interviews
 * Creates a new interview. Only accessible by COMPANY users.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (!company) {
      return NextResponse.json({ message: "Company profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      jobSeekerId,
      applicationId,
      title,
      description,
      scheduledAt,
      duration,
      meetingUrl,
    } = body;

    if (!jobSeekerId || !applicationId || !title || !scheduledAt || !duration) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const newInterview = await prisma.interview.create({
      data: {
        companyId: company.id,
        jobSeekerId,
        applicationId,
        title,
        description,
        scheduledAt: new Date(scheduledAt),
        duration: parseInt(duration, 10),
        meetingUrl,
        status: "SCHEDULED",
      },
    });

    // Optionally, update the application status
    await prisma.application.update({
      where: { id: applicationId },
      data: { status: "INTERVIEW" },
    });

    return NextResponse.json(newInterview, { status: 201 });
  } catch (error) {
    console.error("[INTERVIEWS_POST]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}