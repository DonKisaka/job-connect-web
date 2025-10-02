"use client"

import { useSession } from "next-auth/react"
import type { Job, JobSeeker, Skill, Company, Application } from "@prisma/client"
import { useRouter } from "next/navigation"
import { useEffect, useState, useTransition } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { JobDialog } from "@/components/ui/job-dialog"
import { 
  MessageSquare, 
  Calendar, 
  Plus,
  Eye,
  MapPin,
  DollarSign,
  Clock,
  Building,  
  FileText,
  Search,
  Briefcase,
  EyeOff,
  Pencil
} from "lucide-react"
import Link from "next/link"
import { SkeletonList } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { User } from "@prisma/client"

type JobWithCompany = Job & {
  company: Pick<Company, 'name' | 'logoUrl'>;
  skills: { skill: Pick<Skill, 'id' | 'name'> }[];
};

export default function JobSeekerDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  type JobSeekerProfile = {
    image?: string
    title?: string
    location?: string
    salaryMin?: number
    salaryMax?: number
    availability?: "OPEN" | "ACTIVELY_SEARCHING" | "NOT_LOOKING"
    bio?: string | null
    workExperiences?: any[]
    skills?: any[]
  }

  type DashboardStats = {
    profileViews?: number
    messages?: number
    interviewRequests?: number
    conversations?: number
    applications?: number
  }

  type Activity = {
    id: string
    type: 'PROFILE_VIEW' | 'MESSAGE' | 'INTERVIEW'
    companyName: string
    timestamp: string
    description: string
  }

  const [profile, setProfile] = useState<JobSeekerProfile | null>(null)
  const [selectedJob, setSelectedJob] = useState<JobWithCompany | null>(null);
  const [jobs, setJobs] = useState<JobWithCompany[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    profileViews: 0,
    messages: 0,
    conversations: 0,
    applications: 0,
  })
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (status === "loading") return
    
    if (!session) {
      router.push("/auth/signin")
      return
    }

    if (session.user.role !== "JOB_SEEKER") {
      router.push("/dashboard/company")
      return
    }

    const fetchDashboardData = async () => {
      setLoading(true)
      try {
        const [dashboardResponse, jobsResponse] = await Promise.all([
          fetch("/api/dashboard/job-seeker"),
          fetch("/api/jobs")
        ]);

        if (dashboardResponse.ok) {
          const data = await dashboardResponse.json()
          setProfile(data.profile || {})
          setStats(data.stats || {})
          setActivities(data.activities || [])
        } else {
          console.error("Failed to fetch dashboard data")
        }

        if (jobsResponse.ok) setJobs(await jobsResponse.json());

      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboardData()
  }, [session, status, router])

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="job_seeker" />
        <main className="container mx-auto px-4 py-8">
          <SkeletonList />
        </main>
      </div>
    )
  }

  const calculateProfileCompletion = () => {
    if (!profile) return 0;

    const fields: (keyof JobSeekerProfile)[] = [
      'image', 'title', 'location', 'bio', 'skills', 'workExperiences'
    ];
    const completedFields = fields.filter(field => {
      const value = profile[field];
      return Array.isArray(value) ? value.length > 0 : !!value;
    }).length;

    return Math.round((completedFields / fields.length) * 100);
  }

  const handleQuickApply = (job: JobWithCompany) => {
    startTransition(async () => {
      try {
        const response = await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId: job.id, companyId: job.companyId }),
        });
  
        if (response.status === 201) {
          toast.success(`Successfully applied for ${job.title}!`);
          // Optionally, update stats or UI
          setStats(prev => ({ ...prev, applications: (prev.applications || 0) + 1 }));
        } else {
          const errorData = await response.json();
          toast.error(errorData.message || "Failed to submit application.");
        }
      } catch (error) {
        toast.error("An error occurred while applying.");
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="job_seeker" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">
            Welcome back, {session?.user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your job search today.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <Card className="modern-card sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Profile Overview
                  <Link href="/dashboard/job-seeker/profile">
                    <Button variant="ghost" size="sm">
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <Avatar className="h-20 w-20 mx-auto mb-4">
                    <AvatarImage src={profile?.image || session?.user?.image || ""} alt={session?.user?.name || "User"} />
                    <AvatarFallback className="text-lg">
                      {session?.user?.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-lg text-foreground">{session?.user?.name}</h3>
                  <p className="text-muted-foreground">{profile?.title || "Add your title"}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mr-2" />
                    {profile?.location || "Add location"}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <DollarSign className="w-4 h-4 mr-2" />
                    {profile?.salaryMin && profile?.salaryMax
                      ? `$${profile.salaryMin}k - $${profile.salaryMax}k`
                      : "Add salary range"
                    }
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 mr-2" />
                    {profile?.availability === "OPEN" && "Open to opportunities"}
                    {profile?.availability === "ACTIVELY_SEARCHING" && "Actively searching"}
                    {profile?.availability === "NOT_LOOKING" && "Not looking"}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Profile Visibility</span>
                    {profile?.availability === "NOT_LOOKING" ? (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Eye className="w-4 h-4 text-green-600" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {profile?.availability === "NOT_LOOKING"
                      ? "Your profile is hidden from companies"
                      : "Your profile is visible to companies"
                    }
                  </p>
                </div>

                <Link href="/dashboard/job-seeker/profile">
                  {calculateProfileCompletion() < 100 ? (
                    <Button className="w-full mt-3 mb-2 btn-gradient">
                      <Plus className="w-4 h-4 mr-2" />
                      Complete Profile
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full mt-3 mb-2">
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Analytics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="modern-card bg-blue-50/50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">Profile Views</CardTitle>
                  <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-blue-900 dark:text-blue-100">{stats.profileViews || 0}</div></CardContent>
              </Card>
              <Card className="modern-card bg-purple-50/50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200">Applications</CardTitle>
                  <FileText className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-purple-900 dark:text-purple-100">{stats.applications || 0}</div></CardContent>
              </Card>
              <Card className="modern-card bg-orange-50/50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-200">Interviews</CardTitle>
                  <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-orange-900 dark:text-orange-100">{stats.interviewRequests || 0}</div></CardContent>
              </Card>
              <Card className="modern-card bg-green-50/50 dark:bg-green-900/20 border-green-200 dark:border-green-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">Messages</CardTitle>
                  <MessageSquare className="h-4 w-4 text-green-600 dark:text-green-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-green-900 dark:text-green-100">{stats.conversations || 0}</div></CardContent>
              </Card>
            </div>

            {/* Available Jobs */}
            <Card className="modern-card">
              <CardHeader>
                <CardTitle>Available Jobs</CardTitle>
                <CardDescription>Browse and apply for jobs that match your profile.</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by title, company, or skill..." className="pl-10" />
                  </div>
                  <div className="relative">
                     <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Location" className="pl-10" />
                  </div>
                  <Button className="btn-gradient"><Search className="w-4 h-4 mr-2" />Find Jobs</Button>
                </div>

                {/* Job List */}
                <div className="space-y-4">
                  {jobs.length > 0 ? jobs.slice(0, 5).map(job => (
                    <Card key={job.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4 flex flex-col sm:flex-row items-start gap-4">
                        <Avatar className="h-12 w-12 rounded-md">
                          <AvatarImage src={job.company.logoUrl || ''} />
                          <AvatarFallback className="rounded-md bg-primary/10">
                            <Building className="w-6 h-6 text-primary" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-grow">
                          <div className="flex justify-between items-start">
                            <div>
                              <Link href={`/jobs/${job.id}`} className="font-semibold text-lg hover:underline">{job.title}</Link>
                              <p className="text-sm text-muted-foreground">{job.company.name}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-foreground">
                                {job.salaryMin && job.salaryMax ? `$${job.salaryMin/1000}k - $${job.salaryMax/1000}k` : 'Competitive'}
                              </p>
                              <p className="text-xs text-muted-foreground">{job.location}</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-3">
                            <Badge variant="outline">{job.employmentType}</Badge>
                            <Badge variant="outline">{job.remoteType}</Badge>
                            {job.skills.slice(0, 3).map(({ skill }) => (
                              <Badge key={skill.id} variant="secondary">{skill.name}</Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex sm:flex-col gap-2 w-full sm:w-auto pt-2 sm:pt-0">
                          <Button size="sm" className="flex-1" onClick={() => setSelectedJob(job)}>View</Button>
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleQuickApply(job)} disabled={isPending}>Apply</Button>
                        </div>
                      </CardContent>
                    </Card>
                  )) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Briefcase className="w-10 h-10 mx-auto mb-3 text-slate-400" />
                      <p>No jobs available right now. Check back later!</p>
                    </div>
                  )}
                </div>
                {jobs.length > 5 && (
                  <div className="text-center mt-6">
                    <Button variant="outline" asChild>
                      <Link href="/jobs">View All Jobs</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <JobDialog 
          job={selectedJob} 
          open={!!selectedJob} 
          onOpenChange={(isOpen) => !isOpen && setSelectedJob(null)} 
        />

      </div>
    </div>
  )
}
