import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic"; // This is the fix

export async function GET(
  req: Request,
  { params }: { params: { jobId: string } }
) {
  const { jobId } = params;

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!company) {
      return new NextResponse("Company not found", { status: 404 });
    }

    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        companyId: company.id,
      },
    });

    if (!job) {
      return new NextResponse("Job not found or access denied", { status: 404 });
    }

    const applications = await prisma.application.findMany({
      where: {
        jobId: jobId,
      },
      include: {
        jobSeeker: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("[JOB_APPLICATIONS_GET]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}