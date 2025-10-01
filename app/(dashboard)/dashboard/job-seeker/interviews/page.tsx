'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { SkeletonList } from "@/components/ui/skeleton"
import { Calendar, Clock, Building, Briefcase } from "lucide-react"
import { Badge } from "@/components/ui/badge"

type Interview = {
  id: string;
  title: string;
  scheduledAt: string;
  duration: number;
  status: string;
  meetingUrl: string | null;
  company: {
    name: string;
    logoUrl: string | null;
  };
  application: {
    job: {
      title: string;
    } | null;
  } | null;
};

export default function JobSeekerInterviews() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push('/auth/signin'); return; }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return; }

    const fetchInterviews = async () => {
      try {
        const response = await fetch('/api/interviews');
        if (response.ok) {
          setInterviews(await response.json());
        }
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, [session, status, router]);

  if (loading || status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="job_seeker" />
        <main className="container mx-auto px-4 py-8"><SkeletonList count={3} /></main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="job_seeker" />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">My Interviews</h1>
          <p className="text-muted-foreground">Keep track of your upcoming and past interviews.</p>
        </div>
        <div className="space-y-6">
          {interviews.length > 0 ? interviews.map(interview => (
            <Card key={interview.id} className="modern-card">
              <CardContent className="p-6 grid md:grid-cols-3 gap-4 items-center">
                <div className="md:col-span-2 space-y-2">
                  <CardTitle className="text-xl">{interview.title}</CardTitle>
                  <p className="text-muted-foreground flex items-center"><Briefcase className="w-4 h-4 mr-2" />For: {interview.application?.job?.title || 'General Discussion'}</p>
                  <p className="text-muted-foreground flex items-center"><Building className="w-4 h-4 mr-2" />With: {interview.company.name}</p>
                  <p className="text-muted-foreground flex items-center"><Calendar className="w-4 h-4 mr-2" />{new Date(interview.scheduledAt).toLocaleString()}</p>
                  <p className="text-muted-foreground flex items-center"><Clock className="w-4 h-4 mr-2" />{interview.duration} minutes</p>
                </div>
                <div className="flex flex-col items-start md:items-end gap-2">
                  <Badge variant={interview.status === 'SCHEDULED' ? 'default' : 'secondary'}>{interview.status}</Badge>
                  {interview.meetingUrl && <a href={interview.meetingUrl} target="_blank" rel="noopener noreferrer"><Button>Join Meeting</Button></a>}
                </div>
              </CardContent>
            </Card>
          )) : <p>You have no scheduled interviews.</p>}
        </div>
      </div>
    </div>
  );
}