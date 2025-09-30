import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

export default function CompanyInterviews() {
  const { data: session, status } = useSession()
  const router = useRouter()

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
  }, [session, status, router])

  const upcomingInterviews = [
    {
      id: 1,
      candidate: "Sarah Johnson",
      candidateAvatar: null,
      position: "Senior Frontend Developer",
      date: "2025-09-26",
      time: "2:00 PM",
      duration: "60 minutes",
      type: "video",
      location: "Google Meet",
      interviewer: "You",
      status: "confirmed",
      notes: "Technical interview focusing on React and system design.",
      candidateEmail: "sarah.johnson@email.com"
    },
    {
      id: 2,
      candidate: "Michael Chen",
      candidateAvatar: null,
      position: "Full Stack Developer",
      date: "2025-09-28",
      time: "10:00 AM",
      duration: "45 minutes",
      type: "phone",
      location: "Phone Call",
      interviewer: "Mike Johnson (CTO)",
      status: "pending",
      notes: "Initial screening call to discuss background and role.",
      candidateEmail: "michael.chen@email.com"
    }
  ]

  const pastInterviews = [
    {
      id: 3,
      candidate: "Emily Rodriguez",
      candidateAvatar: null,
      position: "UX/UI Designer",
      date: "2025-09-20",
      time: "3:00 PM",
      duration: "90 minutes",
      type: "video",
      location: "Zoom",
      interviewer: "Design Team",
      status: "completed",
      result: "hired",
      feedback: "Excellent design skills and great cultural fit. Recommended for hire.",
      candidateEmail: "emily.rodriguez@email.com"
    },
    {
      id: 4,
      candidate: "Alex Thompson",
      candidateAvatar: null,
      position: "Backend Developer",
      date: "2025-09-15",
      time: "1:00 PM",
      duration: "60 minutes",
      type: "in-person",
      location: "Office Conference Room A",
      interviewer: "Engineering Team",
      status: "completed",
      result: "declined",
      feedback: "Good technical skills but not the right fit for our current needs.",
      candidateEmail: "alex.thompson@email.com"
    }
  ]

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

  if (status === "loading") {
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
      <DashboardNav userType="company" />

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
                            <AvatarImage src={interview.candidateAvatar || ""} />
                            <AvatarFallback>
                              {interview.candidate.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-1">{interview.candidate}</h3>
                            <p className="text-muted-foreground mb-2">{interview.position}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-1" />
                                {new Date(interview.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                              </div>
                              <div className="flex items-center">
                                <Clock className="w-4 h-4 mr-1" />
                                {interview.time} ({interview.duration})
                              </div>
                              <div className="flex items-center">
                                {getTypeIcon(interview.type)}
                                <span className="ml-1 capitalize">{interview.type}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          {getStatusBadge(interview.status)}
                          {interview.type === "video" && (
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
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                              <span>{interview.location}</span>
                            </div>
                            <div className="flex items-center">
                              <User className="w-4 h-4 mr-2 text-slate-400" />
                              <span>Interviewer: {interview.interviewer}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="text-slate-400 mr-2">✉</span>
                              <span>{interview.candidateEmail}</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-primary dark:text-white mb-2">Interview Notes</h4>
                          <p className="text-sm text-muted-foreground">{interview.notes}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-slate-500">
                          Interview in {Math.ceil((new Date(interview.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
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
                          <Avatar className="h-12 w-12"><AvatarImage src={interview.candidateAvatar || ""} /><AvatarFallback>{interview.candidate.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-1">{interview.candidate}</h3>
                            <p className="text-muted-foreground mb-2">{interview.position}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{new Date(interview.date).toLocaleDateString()}</div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />{interview.time}</div>
                              <div className="flex items-center">{getTypeIcon(interview.type)}<span className="ml-1 capitalize">{interview.type}</span></div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{getResultIcon(interview.result)}{getResultBadge(interview.result)}</div>
                      </div>

                      <div className="mb-4"><h4 className="font-medium text-primary dark:text-white mb-2">Interview Feedback</h4><p className="text-sm text-muted-foreground bg-card p-3 rounded-lg">{interview.feedback}</p></div>

                      <div className="flex items-center justify-between pt-4 border-t"><div className="text-sm text-slate-500">Interviewed by {interview.interviewer}</div><div className="flex space-x-2"><Button variant="outline" size="sm">View Full Report</Button>{interview.result === "hired" && <Button size="sm">Send Offer</Button>}</div></div>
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
