import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { JobStatus, ExperienceLevel, EmploymentType, type SkillLevel } from "@prisma/client";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "COMPANY") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (!company) {
      return new NextResponse("Company not found", { status: 404 });
    }

    const jobs = await prisma.job.findMany({
      where: { companyId: company.id },
      include: {
        skills: { include: { skill: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(jobs);
  } catch (error) {
    console.error("[COMPANY_JOBS_GET]", error)
    return NextResponse.json({ message: "Internal Error" }, { status: 500 });
  }
}

interface SkillInput {
  name: string;
  level: SkillLevel;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "COMPANY") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });

    if (!company) {
      return new NextResponse("Company not found", { status: 404 });
    }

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
      return new NextResponse("Title and description are required", {
        status: 400,
      });
    }

    const job = await prisma.job.create({
      data: {
        companyId: company.id,
        title,
        description,
        requirements,
        benefits,
        department,
        location: location,
        salaryMin: salaryMin ? parseInt(salaryMin, 10) : null,
        salaryMax: salaryMax ? parseInt(salaryMax, 10) : null,
        experienceLevel: experienceLevel as ExperienceLevel,
        remoteType,
        employmentType: employmentType ? (employmentType.toUpperCase() as EmploymentType) : null,
        status: status.toUpperCase() as JobStatus,
        skills: {
          create: await Promise.all(
            (skills as SkillInput[]).map(async (skillData) => {
              const existingSkill = await prisma.skill.findUnique({
                where: { name: skillData.name },
              });

              if (existingSkill) {
                return {
                  skill: { connect: { id: existingSkill.id } },
                  // The level is on JobSeekerSkill, not JobSkill.
                  // For now, we just connect the skill.
                  // If we wanted to add a required level, we'd need to modify the JobSkill model.
                  // Let's stick to the current schema for JobSkill.
                  required: true, // Defaulting to true
                };
              } else {
                return {
                  skill: {
                    create: { name: skillData.name },
                  },
                  required: true,
                };
              }
            })
          ),
        },
      },
    });

    return NextResponse.json(job);
  } catch (error) {
    console.error("[JOBS_POST]", error)
    return NextResponse.json({ message: "Internal Error" }, { status: 500 });
  }
}