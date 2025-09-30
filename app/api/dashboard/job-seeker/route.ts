import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatDistanceToNow } from "date-fns"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return new NextResponse("Unauthenticated", { status: 401 })
    }

    if (session.user.role !== "JOB_SEEKER") {
      return new NextResponse("Forbidden", { status: 403 })
    }

    const userId = session.user.id

    // Fetch profile, stats, and activities in parallel for performance
    const [userWithProfile, stats, recentMessages, recentInterviews, recentApplications] = await Promise.all([
      // 1. Fetch User and JobSeeker data
      prisma.user.findUnique({
        where: { id: userId },
        include: {
          jobSeeker: { 
            select: {
              title: true,
              location: true,
              salaryMin: true,
              salaryMax: true,
              availability: true,
              experiences: true, 
              skills: true,        
            },
          },
        },
      }),

      // 2. Fetch aggregated stats
      prisma.$transaction(async (tx) => {
        // Since there is no Activity model, we'll simulate profile views for now.
        const profileViews = 12 // Placeholder
        const messages = await tx.message.count({ where: { receiverId: userId } })
        const interviewRequests = await tx.interview.count({ where: { jobSeekerId: userId } })
        const applications = await tx.application.count({ where: { jobSeekerId: userId } })
        return { profileViews, messages, interviewRequests, applications }
      }),

      // 3. Fetch recent activities from different models
      prisma.message.findMany({
        where: { receiverId: userId },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { sender: { select: { name: true } } },
      }),
      prisma.interview.findMany({
        where: { jobSeekerId: userId },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { company: { select: { name: true } } },
      }),
      prisma.application.findMany({
        where: { jobSeekerId: userId },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { job: { select: { title: true } }, company: { select: { name: true } } },
      })
    ])

    if (!userWithProfile) {
      return new NextResponse("User profile not found", { status: 404 })
    }

    // Format the data for the frontend
    const profile = {
      image: userWithProfile.image,
      title: userWithProfile.jobSeeker?.title,
      location: userWithProfile.jobSeeker?.location,
      salaryMin: userWithProfile.jobSeeker?.salaryMin,
      salaryMax: userWithProfile.jobSeeker?.salaryMax,
      availability: userWithProfile.jobSeeker?.availability,
      workExperiences: userWithProfile.jobSeeker?.experiences || [],
      skills: userWithProfile.jobSeeker?.skills || [],
    }

    // Combine and format activities from different sources
    const combinedActivities = [
      ...recentMessages.map(m => ({
        id: m.id,
        type: 'MESSAGE' as const,
        timestamp: m.createdAt,
        description: `New message from ${m.sender.name}`,
      })),
      ...recentInterviews.map(i => ({
        id: i.id,
        type: 'INTERVIEW' as const,
        timestamp: i.createdAt,
        description: `Interview scheduled with ${i.company.name} for ${i.title}`,
      })),
      ...recentApplications.map(a => ({
        id: a.id,
        type: 'PROFILE_VIEW' as const, // Simulating as a profile view for variety
        timestamp: a.createdAt,
        description: `Your application for ${a.job?.title} at ${a.company.name} was viewed.`,
      })),
    ];

    // Sort all activities by date and take the most recent ones
    const activities = combinedActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5)
      .map(activity => ({ ...activity, timestamp: `${formatDistanceToNow(new Date(activity.timestamp))} ago` }));

    const dashboardData = {
      profile,
      stats,
      activities,
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error("[JOB_SEEKER_DASHBOARD_GET]", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

// Note: This assumes your Prisma schema has the necessary models and relations:
// - User -> JobSeeker
// - JobSeeker -> Experience, JobSeekerSkill
// - Message, Interview, Application models with appropriate fields and relations to the User/JobSeeker.