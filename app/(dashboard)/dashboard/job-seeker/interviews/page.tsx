'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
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
  Building,
  CheckCircle,
  XCircle,
  ExternalLink
} from "lucide-react"

export default function JobSeekerInterviews() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }
  }, [session, status, router])

  const upcomingInterviews = [
    {
      id: 1,
      company: 'TechCorp Inc.',
      companyLogo: null,
      position: 'Senior Frontend Developer',
      date: '2025-09-26',
      time: '2:00 PM',
      duration: '60 minutes',
      type: 'video',
      location: 'Google Meet',
      interviewer: 'John Doe (Hiring Manager)',
      status: 'confirmed',
      notes: 'Technical interview focusing on React and system design.'
    },
    {
      id: 2,
      company: 'StartupXYZ',
      companyLogo: null,
      position: 'Full Stack Developer',
      date: '2025-09-28',
      time: '10:00 AM',
      duration: '45 minutes',
      type: 'phone',
      location: 'Phone Call',
      interviewer: 'Recruiter',
      status: 'pending',
      notes: 'Initial screening call.'
    }
  ]

  const pastInterviews = [
    {
      id: 3,
      company: 'DesignCo',
      companyLogo: null,
      position: 'UI/UX Developer',
      date: '2025-09-20',
      time: '3:00 PM',
      duration: '90 minutes',
      type: 'video',
      location: 'Zoom',
      interviewer: 'Design Team',
      status: 'completed',
      result: 'declined',
      feedback: 'Good skills but not the right fit.'
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed': return <Badge className="bg-green-100 text-green-700">Confirmed</Badge>
      case 'pending': return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>
      case 'completed': return <Badge className="bg-blue-100 text-blue-700">Completed</Badge>
      default: return <Badge variant="secondary">{status}</Badge>
    }
  }

  // const getStatusBadgeText = (status: string) => {
  //   if (status === 'confirmed') return 'Confirmed'
  //   if (status === 'pending') return 'Pending'
  //   if (status === 'completed') return 'Completed'
  //   return status
  // }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="job_seeker" />
        <main className="container mx-auto px-4 py-8"><SkeletonList count={4} /></main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="job_seeker" />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Interviews</h1>
          <p className="text-muted-foreground">Manage your interview schedule and track your progress</p>
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="modern-card p-1">
            <TabsTrigger value="upcoming">Upcoming ({upcomingInterviews.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastInterviews.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-6">
            {upcomingInterviews.length > 0 ? (
              <div className="space-y-4">
                {upcomingInterviews.map(interview => (
                  <Card key={interview.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12"><AvatarImage src={interview.companyLogo || ''} /><AvatarFallback><Building className="w-6 h-6"/></AvatarFallback></Avatar>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-1">{interview.position} • {interview.company}</h3>
                            <p className="text-muted-foreground mb-2">{interview.interviewer}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{new Date(interview.date).toLocaleDateString()}</div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />{interview.time}</div>
                              <div className="flex items-center">{getStatusBadge(interview.status)}</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {interview.type === 'video' && <Button size="sm" className="btn-gradient"><ExternalLink className="w-4 h-4 mr-2"/>Join Meeting</Button>}
                          <Button variant="outline" size="sm">Add to Calendar</Button>
                        </div>
                      </div>

                      <div className="mb-4"><h4 className="font-medium text-primary mb-2">Preparation Notes</h4><p className="text-sm text-muted-foreground">{interview.notes}</p></div>

                      <div className="flex items-center justify-between pt-4 border-t"><div className="text-sm text-slate-500">Interview in {Math.ceil((new Date(interview.date).getTime() - new Date().getTime())/(1000*60*60*24))} days</div><div className="flex space-x-2"><Button variant="outline" size="sm">Reschedule</Button></div></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card><CardContent className="text-center py-12"><Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-primary dark:text-white mb-2">No upcoming interviews</h3><p className="text-slate-600">Interview requests will appear here when companies want to meet with you</p></CardContent></Card>
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-6">
            {pastInterviews.length > 0 ? (
              <div className="space-y-4">
                {pastInterviews.map(interview => (
                  <Card key={interview.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4"><Avatar className="h-12 w-12"><AvatarImage src={interview.companyLogo || ''} /><AvatarFallback><Building className="w-6 h-6"/></AvatarFallback></Avatar>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground mb-1">{interview.position} • {interview.company}</h3>
                            <p className="text-muted-foreground mb-2">{interview.interviewer}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground"><div className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{new Date(interview.date).toLocaleDateString()}</div><div className="flex items-center"><Clock className="w-4 h-4 mr-1" />{interview.time}</div><div className="flex items-center">{getStatusBadge(interview.status)}</div></div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{interview.result === 'hired' ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}{getStatusBadge(interview.status)}</div>
                      </div>

                      <div className="mb-4"><h4 className="font-medium text-primary mb-2">Feedback</h4><p className="text-sm text-muted-foreground bg-card p-3 rounded-lg">{interview.feedback || 'No feedback provided yet.'}</p></div>

                      <div className="flex items-center justify-between pt-4 border-t"><div className="text-sm text-slate-500">Interviewed with {interview.interviewer}</div><div className="flex space-x-2"><Button variant="outline" size="sm">View Details</Button></div></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card><CardContent className="text-center py-12"><Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-primary dark:text-white mb-2">No past interviews</h3><p className="text-slate-600">Your completed interviews will appear here</p></CardContent></Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
