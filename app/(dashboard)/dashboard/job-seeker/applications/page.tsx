'use client'

import { useSession } from "next-auth/react"
import type { Application, Job, Company } from "@prisma/client"
import { useRouter } from "next/navigation"
import { useEffect, useState, useMemo } from "react"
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

type ApplicationWithRelations = Application & {
  job: Pick<Job, 'title' | 'location' | 'salaryMin' | 'salaryMax' | 'description' | 'requirements'> | null;
  company: Pick<Company, 'name' | 'logoUrl'>;
};

export default function JobSeekerApplications() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [applications, setApplications] = useState<ApplicationWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }

    const fetchApplications = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/applications/job-seeker');
        if (response.ok) {
          setApplications(await response.json());
        }
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [session, status, router])

  const { activeApplications, pastApplications } = useMemo(() => {
    const active = applications.filter(app => app.status !== 'REJECTED' && app.status !== 'ACCEPTED');
    const past = applications.filter(app => app.status === 'REJECTED' || app.status === 'ACCEPTED');
    return { activeApplications: active, pastApplications: past };
  }, [applications]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING": return <Badge className="bg-gray-100 text-gray-700">Pending</Badge>
      case "REVIEWING": return <Badge className="bg-yellow-100 text-yellow-700">In Review</Badge>
      case "INTERVIEW": return <Badge className="bg-blue-100 text-blue-700">Interview</Badge>
      case "OFFER": return <Badge className="bg-green-100 text-green-700">Offer</Badge>
      case "ACCEPTED": return <Badge className="bg-green-100 text-green-700">Accepted</Badge>
      case "REJECTED": return <Badge className="bg-red-100 text-red-700">Rejected</Badge>
      default: return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "INTERVIEW":
      case "OFFER":
      case "ACCEPTED":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "REJECTED":
        return <XCircle className="w-5 h-5 text-red-600" />
      case "REVIEWING":
        return <AlertCircle className="w-5 h-5 text-yellow-600" />
      default:
        return <Clock className="w-5 h-5 text-slate-400" />
    }
  }

  if (status === "loading" || loading) {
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeApplications.map(app => (
                  <Card key={app.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12"><AvatarImage src={app.company.logoUrl || ""} /><AvatarFallback><Building className="w-6 h-6"/></AvatarFallback></Avatar>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-foreground mb-1">{app.job?.title || 'Job no longer available'}</h3>
                            <p className="text-muted-foreground mb-2">{app.company.name}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                              <div className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{app.job?.location || 'N/A'}</div>
                              <div className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />
                                {app.job?.salaryMin && app.job?.salaryMax ? `$${app.job.salaryMin/1000}k - $${app.job.salaryMax/1000}k` : 'Competitive'}
                              </div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />Applied {new Date(app.createdAt).toLocaleDateString()}</div>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{app.job?.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{getStatusIcon(app.status)}{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-muted-foreground">Updated {new Date(app.updatedAt).toLocaleDateString()}</div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-2"/>View Job</Button>
                          {app.status === 'INTERVIEW' && <Button size="sm"><ExternalLink className="w-4 h-4 mr-2"/>View Interview</Button>}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pastApplications.map(app => (
                  <Card key={app.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12"><AvatarImage src={app.company.logoUrl || ""} /><AvatarFallback><Building className="w-6 h-6"/></AvatarFallback></Avatar>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-foreground mb-1">{app.job?.title || 'Job no longer available'}</h3>
                            <p className="text-muted-foreground mb-2">{app.company.name}</p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                              <div className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{app.job?.location || 'N/A'}</div>
                              <div className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />
                                {app.job?.salaryMin && app.job?.salaryMax ? `$${app.job.salaryMin/1000}k - $${app.job.salaryMax/1000}k` : 'Competitive'}
                              </div>
                              <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />Applied {new Date(app.createdAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">{getStatusIcon(app.status)}{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-muted-foreground">Closed on {new Date(app.updatedAt).toLocaleDateString()}</div>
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
