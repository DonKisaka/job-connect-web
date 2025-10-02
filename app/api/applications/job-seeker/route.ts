import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/applications/job-seeker
 * Fetches all applications for the logged-in job seeker.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || session.user.role !== 'JOB_SEEKER') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const jobSeeker = await prisma.jobSeeker.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!jobSeeker) {
      return NextResponse.json({ message: 'Job seeker profile not found' }, { status: 404 });
    }

    const applications = await prisma.application.findMany({
      where: { jobSeekerId: jobSeeker.id },
      orderBy: { createdAt: 'desc' },
      include: {
        job: { select: { title: true, location: true, salaryMin: true, salaryMax: true, description: true, requirements: true } },
        company: { select: { name: true, logoUrl: true } },
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Error fetching job seeker applications:', error);
    return NextResponse.json({ message: 'Error fetching applications' }, { status: 500 });
  }
}