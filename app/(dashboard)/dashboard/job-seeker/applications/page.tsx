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
  FileText,
  Clock,
  MapPin,
  DollarSign,
  Building,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Eye,
  MessageSquare
} from "lucide-react"

export default function JobSeekerApplications() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }
  }, [session, status, router])

  const activeApplications = [
    {
      id: 1,
      company: "TechCorp Inc.",
      companyLogo: null,
      position: "Senior Frontend Developer",
      location: "San Francisco, CA",
      salary: "$120k - $150k",
      appliedDate: "2025-09-20",
      status: "under_review",
      description: "We're looking for a senior frontend developer to join our growing team...",
      requirements: ["5+ years React experience", "TypeScript", "Team leadership"],
      lastUpdate: "2 days ago"
    },
    {
      id: 2,
      company: "StartupXYZ",
      companyLogo: null,
      position: "Full Stack Developer",
      location: "Remote",
      salary: "$90k - $120k",
      appliedDate: "2025-09-18",
      status: "interview_scheduled",
      description: "Join our fast-growing startup as a full stack developer...",
      requirements: ["React", "Node.js", "PostgreSQL"],
      lastUpdate: "1 day ago"
    }
  ]

  const pastApplications = [
    {
      id: 3,
      company: "DesignCo",
      companyLogo: null,
      position: "UI/UX Developer",
      location: "Los Angeles, CA",
      salary: "$80k - $110k",
      appliedDate: "2025-09-10",
      status: "rejected",
      description: "Looking for a UI/UX developer with strong design and development skills...",
      requirements: ["React", "Figma", "CSS"],
      lastUpdate: "1 week ago",
      feedback: "Strong technical skills but looking for more design experience."
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "under_review": return <Badge className="bg-blue-100 text-blue-700">Under Review</Badge>
      case "interview_scheduled": return <Badge className="bg-green-100 text-green-700">Interview Scheduled</Badge>
      case "application_viewed": return <Badge className="bg-yellow-100 text-yellow-700">Application Viewed</Badge>
      case "rejected": return <Badge className="bg-red-100 text-red-700">Rejected</Badge>
      case "withdrawn": return <Badge className="bg-gray-100 text-gray-700">Withdrawn</Badge>
      case "offered": return <Badge className="bg-green-100 text-green-700">Offer Received</Badge>
      default: return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "interview_scheduled":
      case "offered":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-600" />
      case "under_review":
      case "application_viewed":
        return <AlertCircle className="w-5 h-5 text-yellow-600" />
      default:
        return <Clock className="w-5 h-5 text-slate-400" />
    }
  }

  if (status === "loading") {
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
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">My Applications</h1>
          <p className="text-muted-foreground">Track your job applications and their progress</p>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="modern-card p-1">
            <TabsTrigger value="active">Active ({activeApplications.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastApplications.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {activeApplications.length > 0 ? (
              <div className="space-y-4">
                {activeApplications.map(app => (
                  <Card key={app.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12"><AvatarImage src={app.companyLogo || ""} /><AvatarFallback><Building className="w-6 h-6"/></AvatarFallback></Avatar>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-foreground mb-1">{app.position}</h3>
                            <p className="text-muted-foreground mb-2">{app.company}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                              <div className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{app.location}</div>
                              <div className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />{app.salary}</div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />Applied {new Date(app.appliedDate).toLocaleDateString()}</div>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{app.description}</p>
                            <div className="flex flex-wrap gap-2">{app.requirements.slice(0,3).map((r,i)=>(<Badge key={i} variant="outline" className="text-xs">{r}</Badge>))}{app.requirements.length>3 && <Badge variant="outline" className="text-xs">+{app.requirements.length-3} more</Badge>}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{getStatusIcon(app.status)}{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-muted-foreground">Last updated {app.lastUpdate}</div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-2"/>View Job</Button>
                          <Button variant="outline" size="sm"><MessageSquare className="w-4 h-4 mr-2"/>Message Company</Button>
                          {app.status === 'interview_scheduled' && <Button size="sm"><ExternalLink className="w-4 h-4 mr-2"/>View Interview</Button>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card><CardContent className="text-center py-12"><FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-foreground mb-2">No active applications</h3><p className="text-slate-600 mb-4">Start applying to jobs to see your applications here</p><Button className="btn-gradient">Browse Jobs</Button></CardContent></Card>
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-6">
            {pastApplications.length > 0 ? (
              <div className="space-y-4">
                {pastApplications.map(app => (
                  <Card key={app.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12"><AvatarImage src={app.companyLogo || ""} /><AvatarFallback><Building className="w-6 h-6"/></AvatarFallback></Avatar>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-foreground mb-1">{app.position}</h3>
                            <p className="text-muted-foreground mb-2">{app.company}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                              <div className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{app.location}</div>
                              <div className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />{app.salary}</div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />Applied {new Date(app.appliedDate).toLocaleDateString()}</div>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{app.description}</p>
                            {app.feedback && <div className="mb-3"><h4 className="text-sm font-medium text-primary dark:text-white mb-1">Feedback</h4><p className="text-sm text-muted-foreground bg-card p-2 rounded">{app.feedback}</p></div>}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{getStatusIcon(app.status)}{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-muted-foreground">Last updated {app.lastUpdate}</div>
                        <div className="flex space-x-2"><Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-2"/>View Details</Button></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card><CardContent className="text-center py-12"><FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-primary dark:text-white mb-2">No past applications</h3><p className="text-slate-600">Your completed and closed applications will appear here</p></CardContent></Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
