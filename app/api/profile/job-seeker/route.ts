import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const experienceSchema = z.object({
  id: z.string(),
  role: z.string(),
  company: z.string(),
  description: z.string().optional().nullable(),
  from: z.string(),
  to: z.string().optional().nullable(),
})

const educationSchema = z.object({
  id: z.string(),
  school: z.string(),
  degree: z.string(),
  year: z.string().optional().nullable(),
})

const skillSchema = z.object({
  name: z.string(),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
});

const profileUpdateSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  headline: z.string().optional(),
  about: z.string().optional(),
  location: z.string().optional(),
  phone: z.string().optional().nullable(),
  availability: z.enum(["OPEN", "ACTIVELY_SEARCHING", "NOT_LOOKING"]).optional(),
  salaryMin: z.union([z.string(), z.number()]).optional().nullable(),
  salaryMax: z.union([z.string(), z.number()]).optional().nullable(),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).optional().nullable(),
  noticePeriod: z.string().optional().nullable(),
  remotePreference: z.enum(["REMOTE", "ONSITE", "HYBRID"]).optional(),
  resumeUrl: z.string().url().optional().nullable(),
  website: z
    .string()
    .optional()
    .nullable()
    .transform((val) => (val === "" || z.string().url().safeParse(val).success ? val : null)),
  skills: z.array(skillSchema).optional(),
  avatar: z.string().optional(),
  experience: z.array(experienceSchema).optional(),
  education: z.array(educationSchema).optional(),
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "JOB_SEEKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const jobSeeker = await prisma.jobSeeker.findUnique({
      where: { userId: session.user.id },
      select: {
        title: true,
        location: true,
        bio: true,
        website: true,
        phone: true,
        salaryMin: true,
        salaryMax: true,
        availability: true,
        resumeUrl: true,
        experienceLevel: true,
        noticePeriod: true,
        remotePreference: true,
        user: {
          select: {
            name: true,
            email: true,
            image: true,
          },
        },
        skills: {
          select: {
            skill: true,
            level: true,
          },
        },
        experiences: { orderBy: { startDate: "desc" } },
        educations: { orderBy: { endDate: "desc" } },
      },
    })

    if (!jobSeeker) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const profileData = {
      avatar: jobSeeker.user.image,
      fullName: jobSeeker.user.name,
      email: jobSeeker.user.email,
      headline: jobSeeker.title,
      about: jobSeeker.bio,
      location: jobSeeker.location,
      phone: jobSeeker.phone,
      website: jobSeeker.website,
      availability: jobSeeker.availability,
      salaryMin: jobSeeker.salaryMin,
      salaryMax: jobSeeker.salaryMax,
      resumeUrl: jobSeeker.resumeUrl,
      experienceLevel: jobSeeker.experienceLevel,
      noticePeriod: jobSeeker.noticePeriod,
      remotePreference: jobSeeker.remotePreference,
      skills: jobSeeker.skills.map((s) => ({ name: s.skill.name, level: s.level })),
      experience: jobSeeker.experiences.map(exp => ({
        ...exp,
        role: exp.title,
        from: new Date(exp.startDate).getFullYear().toString(),
        to: exp.endDate ? new Date(exp.endDate).getFullYear().toString() : 'Present',
      })).sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()),
      education: jobSeeker.educations.map(edu => ({...edu, school: edu.institution, year: edu.endDate ? new Date(edu.endDate).getFullYear().toString() : '' })),
    }

    return NextResponse.json(profileData)
  } catch (error) {
    console.error("Error fetching job seeker profile:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "JOB_SEEKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const parsedBody = profileUpdateSchema.parse(body)
    const {
      fullName,
      headline,
      about,
      location,
      phone,
      website,
      availability,
      salaryMin,
      salaryMax,
      resumeUrl,
      experienceLevel,
      noticePeriod,
      remotePreference,
      avatar,
      experience,
      education,
    } = parsedBody

    // Upsert skills and get their IDs
    const skillUpsertOps =
      parsedBody.skills?.map((skill) =>
        prisma.skill.upsert({
          where: { name: skill.name },
          update: {},
          create: { name: skill.name, category: "TECHNICAL" },
        })
      ) ?? []
    const upsertedSkills = await prisma.$transaction(skillUpsertOps)

    const skillRecords = upsertedSkills.map((dbSkill, index) => ({ ...dbSkill, level: parsedBody.skills![index].level }))

    const jobSeekerProfile = await prisma.jobSeeker.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })
    if (!jobSeekerProfile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

    const [user, jobSeeker] = await prisma.$transaction([
      prisma.user.update({
        where: { id: session.user.id },
        data: { name: fullName, image: avatar },
      }),
      prisma.jobSeeker.update({
        where: { userId: session.user.id },
        data: {
          title: headline,
          bio: about,
          location,
          phone,
          website,
          availability,
          salaryMin: salaryMin ? parseInt(String(salaryMin), 10) : null,
          salaryMax: salaryMax ? parseInt(String(salaryMax), 10) : null,
          resumeUrl,
          experienceLevel,
          noticePeriod,
          remotePreference,
          skills: skillRecords.length > 0 ? {
            deleteMany: {}, // Clear existing skills
            create: skillRecords.map((skill) => ({
              skill: { connect: { id: skill.id } },
              level: skill.level,
            })),
          } : undefined,
        },
        include: { experiences: true, educations: true },
      }),
    ])

    // Handle Experience updates
    const experienceUpdates = experience?.map(exp => {
      const startDate = new Date(`${exp.from}-01-01`);
      const endDate = exp.to && exp.to !== 'Present' ? new Date(`${exp.to}-01-01`) : null;

      const data = {
        jobSeekerId: jobSeekerProfile.id,
        title: exp.role, // Maps frontend 'role' to backend 'title'
        company: exp.company,
        description: exp.description,
        startDate: startDate,
        endDate: endDate,
      }
      return prisma.experience.upsert({
        where: { id: exp.id.startsWith('new_') ? `_` : exp.id },
        create: data,
        update: data,
      })
    }) ?? [];

    // Handle Education updates
    const educationUpdates = education?.map(edu => {
      const endDate = edu.year ? new Date(`${edu.year}-01-01`) : null;
      const data = {
        jobSeekerId: jobSeekerProfile.id,
        institution: edu.school, // Maps frontend 'school' to backend 'institution'
        degree: edu.degree,
        field: '', // Not in form
        endDate: endDate,
        startDate: endDate || new Date(), // Placeholder, as it's not in the form
      }
      return prisma.education.upsert({
        where: { id: edu.id.startsWith('new_') ? `_` : edu.id },
        create: data,
        update: data,
      })
    }) ?? [];

    await prisma.$transaction([
      ...experienceUpdates,
      ...educationUpdates,
    ]);

    return NextResponse.json({ message: "Profile updated successfully" })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error("Error updating job seeker profile:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
