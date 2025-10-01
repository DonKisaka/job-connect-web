import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ExperienceLevel, JobStatus, EmploymentType, type SkillLevel } from "@prisma/client";

interface SkillInput {
  name: string;
  level: SkillLevel;
}

async function getJobAndVerifyOwnership(jobId: string, userId: string) {
  const company = await prisma.company.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!company) {
    return { company: null, job: null, error: new NextResponse("Company not found", { status: 404 }) };
  }

  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      companyId: company.id,
    },
    include: {
      skills: {
        include: {
          skill: true,
        },
      },
    },
  });

  if (!job) {
    return { company, job: null, error: new NextResponse("Job not found or access denied", { status: 404 }) };
  }

  return { company, job, error: null };
}

export async function GET(
  req: Request,
  { params }: { params: { jobId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { job, error } = await getJobAndVerifyOwnership(params.jobId, session.user.id);
    if (error) return error;

    return NextResponse.json(job);
  } catch (error) {
    console.error("[JOB_GET]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { jobId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { error } = await getJobAndVerifyOwnership(params.jobId, session.user.id);
    if (error) return error;

    const body = await req.json();
    const {
      title,
      description,
      requirements,
      benefits,
      department,
      location,
      salaryMin,
      salaryMax,
      experienceLevel,
      remoteType,
      employmentType,
      status,
      skills,
    } = body;

    if (!title || !description) {
      return new NextResponse("Title and description are required", { status: 400 });
    }

    // Upsert skills and get their IDs
    const skillUpsertOps = (skills as SkillInput[]).map((skill) =>
      prisma.skill.upsert({
        where: { name: skill.name },
        update: {},
        create: { name: skill.name },
      })
    );
    const upsertedSkills = await prisma.$transaction(skillUpsertOps);

    const skillIdMap = new Map(upsertedSkills.map(s => [s.name, s.id]));

    const updatedJob = await prisma.job.update({
      where: { id: params.jobId },
      data: {
        title,
        description,
        requirements,
        benefits,
        department,
        location,
        salaryMin: salaryMin ? parseInt(salaryMin, 10) : null,
        salaryMax: salaryMax ? parseInt(salaryMax, 10) : null,
        experienceLevel: experienceLevel as ExperienceLevel,
        remoteType,
        employmentType: employmentType ? (employmentType.toUpperCase() as EmploymentType) : null,
        status: status.toUpperCase() as JobStatus,
        skills: {
          deleteMany: {}, // Clear existing skills for this job
          create: (skills as SkillInput[]).map((skill) => ({
            skillId: skillIdMap.get(skill.name)!,
            required: true, // You can expand on this if needed
          })),
        },
      },
    });

    return NextResponse.json(updatedJob);
  } catch (error) {
    console.error("[JOB_PUT]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}