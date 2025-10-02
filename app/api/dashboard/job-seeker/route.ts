import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || session.user.role !== 'JOB_SEEKER') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userId = session.user.id;

    // Fetch profile and stats in parallel
    const [profile, applications, interviews, messages] = await Promise.all([
      prisma.jobSeeker.findUnique({
        where: { userId },
        select: {
          title: true,
          location: true,
          salaryMin: true,
          salaryMax: true,
          availability: true,
          bio: true,
          skills: { select: { skillId: true } },
          experiences: { select: { id: true } },
          educations: { select: { id: true } },
          user: {
            select: {
              name: true,
              image: true,
            }
          }
        },
      }),
      prisma.application.count({ where: { jobSeeker: { userId } } }),
      prisma.interview.count({ where: { jobSeeker: { userId }, status: 'SCHEDULED' } }),
      prisma.message.findMany({
        where: { OR: [{ senderId: userId }, { receiverId: userId }] },
        select: { senderId: true, receiverId: true },
      }),
    ]);

    // Calculate unique conversations
    const conversationPartners = new Set(
      messages.map(msg => (msg.senderId === userId ? msg.receiverId : msg.senderId))
    );

    const stats = {
      profileViews: 0, // Placeholder
      applications: applications,
      interviewRequests: interviews,
      conversations: conversationPartners.size,
    };

    return NextResponse.json({
      profile: profile ? { 
        ...profile, 
        name: profile.user.name,
        image: profile.user.image,
        workExperiences: profile.experiences, 
        skills: profile.skills 
      } : null,
      stats,
      activities: [], // Placeholder for activity feed
    });
  } catch (error) {
    console.error('Error fetching job seeker dashboard data:', error);
    return NextResponse.json({ message: 'Error fetching dashboard data' }, { status: 500 });
  }
}