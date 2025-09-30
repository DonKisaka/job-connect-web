import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const jobSeeker = await prisma.jobSeeker.findUnique({
      where: { userId: session.user.id },
      include: {
        skills: {
          include: {
            skill: true
          }
        },
        experiences: true,
        educations: true
      }
    })

    if (!jobSeeker) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    return NextResponse.json(jobSeeker)
  } catch (error) {
    console.error("Error fetching job seeker profile:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    
    const updatedJobSeeker = await prisma.jobSeeker.update({
      where: { userId: session.user.id },
      data: {
        title: data.title,
        location: data.location,
        bio: data.bio,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        experienceLevel: data.experienceLevel,
        availability: data.availability,
        noticePeriod: data.noticePeriod,
        remotePreference: data.remotePreference,
      }
    })

    return NextResponse.json(updatedJobSeeker)
  } catch (error) {
    console.error("Error updating job seeker profile:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
