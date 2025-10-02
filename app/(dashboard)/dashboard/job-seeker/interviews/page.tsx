'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { SkeletonList } from "@/components/ui/skeleton"
import { 
  Calendar, 
  Clock, 
  Building, 
  Briefcase,
  Video,
  Phone,
  MapPin,
} from "lucide-react"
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

  const getTypeIcon = (interview: Interview) => {
    if (interview.meetingUrl) {
      return <Video className="w-4 h-4 mr-2" />;
    } else {
      return <MapPin className="w-4 h-4 mr-2" />;
    }
  };

  const meetingType = (interview: Interview) => {
    return interview.meetingUrl ? "Video Call" : "In-Person";
  }


  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push('/auth/signin'); return; }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return; }

    const fetchInterviews = async () => {
      try {
        const response = await fetch('/api/interviews/job-seeker');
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {interviews.length > 0 ? (
            interviews.map(interview => (
              <Card key={interview.id} className="modern-card flex flex-col">
                <CardHeader>
                  <CardTitle className="text-xl">{interview.title}</CardTitle>
                  <p className="text-sm text-muted-foreground flex items-center pt-1"><Building className="w-4 h-4 mr-2" />{interview.company.name}</p>
                </CardHeader>
                <CardContent className="flex-grow space-y-3">
                  <p className="text-muted-foreground flex items-center"><Briefcase className="w-4 h-4 mr-2" />For: {interview.application?.job?.title || 'General Discussion'}</p>
                  <p className="text-muted-foreground flex items-center"><Calendar className="w-4 h-4 mr-2" />{new Date(interview.scheduledAt).toLocaleDateString()}</p>
                  <p className="text-muted-foreground flex items-center"><Clock className="w-4 h-4 mr-2" />{new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({interview.duration} mins)</p>
                  <div className="flex items-center text-muted-foreground">
                    {getTypeIcon(interview)} {meetingType(interview)}
                  </div>
                </CardContent>
                <div className="p-6 pt-4 flex flex-col gap-2">
                  <Badge variant={interview.status === 'SCHEDULED' ? 'default' : 'secondary'} className="self-start">{interview.status}</Badge>
                  {interview.meetingUrl && <a href={interview.meetingUrl} target="_blank" rel="noopener noreferrer"><Button className="w-full">Join Meeting</Button></a>}
                </div>
              </Card>
            ))
          ) : <div className="col-span-full text-center py-12 text-muted-foreground"><p>You have no scheduled interviews.</p></div>}
        </div>
      </div>
    </div> 
  );
}