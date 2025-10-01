'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { SkeletonList } from "@/components/ui/skeleton"
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Phone,
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Plus,
  Edit
} from "lucide-react"

type Interview = {
  id: string;
  title: string;
  scheduledAt: string;
  duration: number;
  status: string;
  meetingUrl: string | null;
  jobSeeker: {
    user: {
      name: string | null;
      image: string | null;
    }
  };
  application: {
    job: {
      title: string;
    } | null;
  } | null;
};

interface CompanyInterviewsProps {
  showNav?: boolean;
}

export default function CompanyInterviews({ showNav = true }: CompanyInterviewsProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return

    if (!session) {
      router.push("/auth/signin")
      return
    }

    if (session.user.role !== "COMPANY") {
      router.push("/dashboard/job-seeker")
      return
    }

    const fetchInterviews = async () => {
      try {
        const response = await fetch('/api/interviews/company');
        if (response.ok) {
          setInterviews(await response.json());
        }
      } finally {
        setLoading(false);
      }
    }
    fetchInterviews();
  }, [session, status, router])

  const upcomingInterviews = interviews.filter(i => new Date(i.scheduledAt) >= new Date());
  const pastInterviews = interviews.filter(i => new Date(i.scheduledAt) < new Date());

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-700">Confirmed</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>
      case "completed":
        return <Badge className="bg-blue-100 text-blue-700">Completed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getResultBadge = (result: string) => {
    switch (result) {
      case "hired":
        return <Badge className="bg-green-100 text-green-700">Hired</Badge>
      case "declined":
        return <Badge className="bg-red-100 text-red-700">Declined</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700">Under Review</Badge>
      default:
        return <Badge variant="secondary">{result}</Badge>
    }
  }

  const getResultIcon = (result: string) => {
    switch (result) {
      case "hired":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "declined":
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="w-4 h-4" />
      case "phone":
        return <Phone className="w-4 h-4" />
      case "in-person":
        return <MapPin className="w-4 h-4" />
      default:
        return <Calendar className="w-4 h-4" />
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="company" />
        <main className="container mx-auto px-4 py-8">
          <SkeletonList count={4} />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      {showNav && <DashboardNav userType="company" />}

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Interviews</h1>
            <p className="text-muted-foreground">Manage your interview schedule and candidate evaluations</p>
          </div>
          <Button className="btn-gradient">
            <Plus className="w-4 h-4 mr-2" />
            Schedule Interview
          </Button>
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="modern-card p-1">
            <TabsTrigger value="upcoming">Upcoming ({upcomingInterviews.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastInterviews.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-6">
            {upcomingInterviews.length > 0 ? (
              <div className="space-y-4">
                {upcomingInterviews.map((interview) => (
                  <Card key={interview.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={interview.jobSeeker.user.image || ""} />
                            <AvatarFallback>
                              {interview.jobSeeker.user.name?.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-1">{interview.jobSeeker.user.name}</h3>
                            <p className="text-muted-foreground mb-2">{interview.application?.job?.title}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-1" />
                                {new Date(interview.scheduledAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                              </div>
                              <div className="flex items-center">
                                <Clock className="w-4 h-4 mr-1" />
                                {new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({interview.duration} mins)
                              </div>
                              <div className="flex items-center">
                                {getTypeIcon(interview.meetingUrl ? 'video' : 'phone')}
                                <span className="ml-1 capitalize">{interview.meetingUrl ? 'Video' : 'Phone'}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          {getStatusBadge(interview.status.toLowerCase())}
                          {interview.meetingUrl && (
                            <Button size="sm" className="btn-gradient">
                              <ExternalLink className="w-4 h-4 mr-2" />
                              Join Meeting
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h4 className="font-medium text-primary dark:text-white mb-2">Interview Details</h4>
                          <div className="space-y-2 text-sm">
                            {interview.meetingUrl && <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                              <span>{interview.meetingUrl}</span>
                            </div>}
                            <div className="flex items-center">
                              <User className="w-4 h-4 mr-2 text-slate-400" />
                              <span>Interviewer: You</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-primary dark:text-white mb-2">Interview Notes</h4>
                          <p className="text-sm text-muted-foreground">No notes added yet.</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-slate-500">
                          Interview in {Math.ceil((new Date(interview.scheduledAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-2" />Edit</Button>
                          <Button variant="outline" size="sm"><Calendar className="w-4 h-4 mr-2" />Reschedule</Button>
                          <Button variant="outline" size="sm">Send Reminder</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-primary dark:text-white mb-2">No upcoming interviews</h3>
                  <p className="text-slate-600 mb-4">Schedule interviews with candidates to evaluate their fit for your roles</p>
                  <Button><Plus className="w-4 h-4 mr-2" />Schedule Your First Interview</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-6">
            {pastInterviews.length > 0 ? (
              <div className="space-y-4">
                {pastInterviews.map((interview) => (
                  <Card key={interview.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12"><AvatarImage src={interview.jobSeeker.user.image || ""} /><AvatarFallback>{interview.jobSeeker.user.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-1">{interview.jobSeeker.user.name}</h3>
                            <p className="text-muted-foreground mb-2">{interview.application?.job?.title}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{new Date(interview.scheduledAt).toLocaleDateString()}</div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />{new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                              <div className="flex items-center">{getTypeIcon(interview.meetingUrl ? 'video' : 'phone')}<span className="ml-1 capitalize">{interview.meetingUrl ? 'Video' : 'Phone'}</span></div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{getResultIcon(interview.status.toLowerCase())}{getResultBadge(interview.status.toLowerCase())}</div>
                      </div>

                      <div className="mb-4"><h4 className="font-medium text-primary dark:text-white mb-2">Interview Feedback</h4><p className="text-sm text-muted-foreground bg-card p-3 rounded-lg">No feedback recorded.</p></div>

                      <div className="flex items-center justify-between pt-4 border-t"><div className="text-sm text-slate-500">Interviewed by You</div><div className="flex space-x-2"><Button variant="outline" size="sm">View Full Report</Button></div></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12"><Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-primary dark:text-white mb-2">No past interviews</h3><p className="text-slate-600">Your completed interviews and evaluations will appear here</p></CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
