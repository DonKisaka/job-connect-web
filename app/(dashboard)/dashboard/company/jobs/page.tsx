"use client"

import { Job, JobSkill, Skill, Application, JobSeeker, User } from "@prisma/client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { 
  Plus, 
  MapPin,
  DollarSign,
  Users,
  Eye,
  Edit,
  Trash2,
  Briefcase,
  Calendar,
} from "lucide-react"
import { useDashboard } from "@/context/DashboardContext"

type JobWithRelations = Job & {
  skills: (JobSkill & { skill: Skill })[];
  _count: {
    applications: number;
  };
};

type ApplicationWithRelations = Application & {
  jobSeeker: JobSeeker & {
    user: Pick<User, "name" | "email" | "image">;
  };
};

interface CompanyJobsProps {
  showNav?: boolean;
}

export default function CompanyJobs({ showNav = true }: CompanyJobsProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [jobs, setJobs] = useState<JobWithRelations[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState<JobWithRelations | null>(null)
  const [applications, setApplications] = useState<ApplicationWithRelations[]>([])
  const [isApplicationsLoading, setIsApplicationsLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isScheduling, setIsScheduling] = useState(false);
  const [schedulingFor, setSchedulingFor] = useState<ApplicationWithRelations | null>(null);
  const { targetCompanyJobsTab, setTargetCompanyJobsTab } = useDashboard();

  const [activeTab, setActiveTab] = useState(targetCompanyJobsTab || 'active');

  useEffect(() => {
    if (targetCompanyJobsTab) {
      setActiveTab(targetCompanyJobsTab);
      setTargetCompanyJobsTab(null);
    }
  }, [targetCompanyJobsTab, setTargetCompanyJobsTab]);

  useEffect(() => {
    setIsLoading(true)
    if (status === "loading") return
    
    if (!session) {
      router.push("/auth/signin")
      return
    }

    if (session.user.role !== "COMPANY") {
      router.push("/dashboard/job-seeker")
      return
    }

    const fetchJobs = async () => {
      try {
        const response = await fetch('/api/jobs/company');
        if (response.ok) {
          const data = await response.json();
          setJobs(data);
        } else {
          console.error("Failed to fetch jobs");
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [session, status, router])

  const handleViewApplications = async (job: JobWithRelations) => {
    setSelectedJob(job);
    setIsDialogOpen(true);
    setIsApplicationsLoading(true);
    try {
      const response = await fetch(`/api/jobs/company/${job.id}/applications`);
      if (response.ok) {
        const data = await response.json();
        setApplications(data);
      } else {
        toast.error("Failed to fetch applications.");
      }
    } catch (error) {
      toast.error("An error occurred while fetching applications.");
      console.error("Error fetching applications:", error);
    } finally {
      setIsApplicationsLoading(false);
    }
  }

  const handleStatusChange = async (jobId: string, newStatus: Job["status"]) => {
    // Optimistically update the UI
    const originalJobs = [...jobs];
    setJobs(currentJobs =>
      currentJobs.map(job =>
        job.id === jobId ? { ...job, status: newStatus } : job
      )
    );

    try {
      const response = await fetch(`/api/jobs/company/${jobId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        // Revert the optimistic update on failure
        setJobs(originalJobs);
        toast.error(`Failed to update job status.`);
      } else {
        toast.success(`Job successfully moved to ${newStatus.toLowerCase()}!`);
      }
    } catch (error) {
      setJobs(originalJobs);
      toast.error("An error occurred while updating job status.");
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!schedulingFor) return;

    setIsScheduling(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/interviews/company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...data, 
          jobSeekerId: schedulingFor.jobSeekerId, 
          applicationId: schedulingFor.id 
        }),
      });

      if (response.ok) {
        toast.success("Interview scheduled successfully!");
        setSchedulingFor(null); // Close the scheduling sub-dialog
      } else {
        toast.error("Failed to schedule interview.");
      }
    } finally {
      setIsScheduling(false);
    }
  }

  const activeJobs = jobs.filter(job => job.status === 'ACTIVE');
  const draftJobs = jobs.filter(job => job.status === 'DRAFT');
  const closedJobs = jobs.filter(job => job.status === 'CLOSED' || job.status === 'PAUSED');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
      case "draft":
      case "DRAFT":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Draft</Badge>
      case "closed":
      case "CLOSED":
      case "PAUSED":
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Closed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getRemoteBadge = (remote: string) => {
    switch (remote.toUpperCase()) {
      case "REMOTE":
        return <Badge variant="outline" className="text-blue-600 border-blue-200">Remote</Badge>
      case "HYBRID":
        return <Badge variant="outline" className="text-purple-600 border-purple-200">Hybrid</Badge>
      case "ONSITE":
        return <Badge variant="outline" className="text-gray-600 border-gray-200">On-site</Badge>
      default:
        return <Badge variant="outline">{remote}</Badge>
    }
  }

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading jobs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      {showNav && <DashboardNav userType="company" />}

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Job Postings</h1>
            <p className="text-muted-foreground">Manage your job postings and track applications</p>
          </div>
          <Link href="/dashboard/company/jobs/new">
            <Button className="btn-gradient">
              <Plus className="w-4 h-4 mr-2" />
              Post New Job
            </Button>
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="modern-card p-1">
            <TabsTrigger value="active">Active ({activeJobs.length})</TabsTrigger>
            <TabsTrigger value="drafts">Drafts ({draftJobs.length})</TabsTrigger>
            <TabsTrigger value="closed">Closed ({closedJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {activeJobs.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeJobs.map((job) => (
                  <Card key={job.id} className="modern-card hover:shadow-lg transition-shadow flex flex-col">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-foreground mb-1">
                                {job.title}
                              </h3>
                              {/* <p className="text-muted-foreground mb-2">{job.department}</p> */}
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(job.status)}
                              {getRemoteBadge(job.remoteType)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1.5" />
                              {job.salaryMin && job.salaryMax 
                                ? `Kshs ${
                                    job.salaryMin >= 1000 ? `${Math.round(job.salaryMin / 1000)}k` : job.salaryMin
                                  } - ${
                                    job.salaryMax >= 1000 ? `${Math.round(job.salaryMax / 1000)}k` : job.salaryMax
                                  }`
                                : "Not specified"}
                            </div>

                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              Posted {new Date(job.createdAt).toLocaleDateString()}
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {job.description}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {job.skills.slice(0, 4).map(({ skill }, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {skill.name}
                              </Badge>
                            ))}
                            {job.skills.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{job.skills.length - 4} more
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex items-center space-x-6 text-sm">
                              <div className="flex items-center text-muted-foreground">
                                <Users className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job._count.applications}</span>
                                <span className="ml-1">applications</span>
                              </div>
                              {/* <div className="flex items-center text-slate-600">
                                <Eye className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job.views}</span>
                                <span className="ml-1">views</span>
                              </div> */}
                            </div>
                            <div className="flex items-center space-x-2">                              
                              <Button variant="outline" size="sm" onClick={() => handleViewApplications(job)}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Applications
                              </Button>
                              <Link href={`/dashboard/company/jobs/${job.id}/edit`}>
                                <Button variant="outline" size="sm">
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit
                                </Button>
                              </Link>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50">
                                    Close
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure you want to close this job?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will move the job to the "Closed" tab and it will no longer be visible to candidates.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleStatusChange(job.id, 'CLOSED')}>Confirm Close</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-primary dark:text-white mb-2">No active job postings</h3>
                  <p className="text-slate-600 mb-4">
                    Create your first job posting to start receiving applications
                  </p>
                  <Link href="/dashboard/company/jobs/new">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Post Your First Job
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="drafts" className="space-y-6">
            {draftJobs.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {draftJobs.map((job) => (
                  <Card key={job.id} className="modern-card hover:shadow-lg transition-shadow border-dashed flex flex-col">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-foreground mb-1">
                                {job.title}
                              </h3>
                              {/* <p className="text-muted-foreground mb-2">{job.department}</p> */}
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(job.status)}
                              {getRemoteBadge(job.remoteType)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salaryMin && job.salaryMax 
                                ? `Kshs ${
                                    job.salaryMin >= 1000 ? `${Math.round(job.salaryMin / 1000)}k` : job.salaryMin
                                  } - ${
                                    job.salaryMax >= 1000 ? `${Math.round(job.salaryMax / 1000)}k` : job.salaryMax
                                  }`
                                : "Not specified"}
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {job.description}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {job.skills.map(({ skill }, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {skill.name}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="text-sm text-slate-500">
                              Draft saved - not yet published
                            </div>
                            <div className="flex items-center space-x-2">
                              <Link href={`/dashboard/company/jobs/${job.id}/edit`}>
                                <Button variant="outline" size="sm">
                                  <Edit className="w-4 h-4 mr-2" />
                                  Continue Editing
                                </Button>
                              </Link>
                              <Button size="sm" onClick={() => handleStatusChange(job.id, 'ACTIVE')}>
                                Publish Job
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-600">
                                    Close
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure you want to close this draft?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will move the job to the "Closed" tab. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleStatusChange(job.id, 'CLOSED')}>Confirm Close</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-primary dark:text-white mb-2">No draft job postings</h3>
                  <p className="text-slate-600">
                    Draft jobs will appear here when you save them before publishing
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="closed" className="space-y-6">
            {closedJobs.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {closedJobs.map((job) => (
                  <Card key={job.id} className="modern-card hover:shadow-lg transition-shadow opacity-75 flex flex-col">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-foreground mb-1">
                                {job.title}
                              </h3>
                              {/* <p className="text-muted-foreground mb-2">{job.department}</p> */}
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(job.status)}
                              {getRemoteBadge(job.remoteType)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salaryMin && job.salaryMax 
                                ? `Kshs ${
                                    job.salaryMin >= 1000 ? `${Math.round(job.salaryMin / 1000)}k` : job.salaryMin
                                  } - ${
                                    job.salaryMax >= 1000 ? `${Math.round(job.salaryMax / 1000)}k` : job.salaryMax
                                  }`
                                : "Not specified"}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              Posted {new Date(job.createdAt).toLocaleDateString()}
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {job.description}
                          </p>
                          
                          <div className="bg-card p-3 rounded-lg mb-4">
                            <p className="text-sm text-muted-foreground">
                              <strong>Closed:</strong> Position filled
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex items-center space-x-6 text-sm">
                              <div className="flex items-center text-slate-600">
                                <Users className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job._count.applications}</span>
                                <span className="ml-1">applications</span>
                              </div>
                              {/* <div className="flex items-center text-slate-600">
                                <Eye className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job.views}</span>
                                <span className="ml-1">views</span>
                              </div> */}
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm" onClick={() => handleViewApplications(job)}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Report
                              </Button>
                              <Link href={`/dashboard/company/jobs/new?repostFrom=${job.id}`}>
                                <Button variant="outline" size="sm">
                                  Repost Job
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-primary dark:text-white mb-2">No closed job postings</h3>
                  <p className="text-slate-600">
                    Closed and completed job postings will appear here
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[625px] modern-card">
          <DialogHeader>
            <DialogTitle>Applications for {selectedJob?.title}</DialogTitle>
            <DialogDescription>
              Review candidates who have applied for this position.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto">
            {isApplicationsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-[250px]" />
                      <Skeleton className="h-4 w-[200px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : applications.length > 0 ? (
              <div className="space-y-4">
                {applications.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent">
                    <div className="flex items-center space-x-4">
                      <Avatar>
                        <AvatarImage src={app.jobSeeker.user.image || ''} />
                        <AvatarFallback>{app.jobSeeker.user.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{app.jobSeeker.user.name}</p>
                        <p className="text-sm text-muted-foreground">{app.jobSeeker.title}</p>
                      </div>
                    </div>
                    <div>
                      <Button variant="outline" size="sm" className="mr-2">View Profile</Button>
                      <Button variant="default" size="sm" onClick={() => setSchedulingFor(app)}>
                        <Calendar className="w-4 h-4 mr-2" /> Schedule
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground">No applications yet for this job.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Nested Dialog for Scheduling */}
      <Dialog open={!!schedulingFor} onOpenChange={(isOpen) => !isOpen && setSchedulingFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Interview with {schedulingFor?.jobSeeker.user.name}</DialogTitle>
            <DialogDescription>
              For the position of: {selectedJob?.title}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleScheduleInterview} className="space-y-4">
            <div>
              <Label htmlFor="title">Interview Title</Label>
              <Input id="title" name="title" placeholder="e.g., Technical Screening" required />
            </div>
            <div>
              <Label htmlFor="scheduledAt">Date and Time</Label>
              <Input id="scheduledAt" name="scheduledAt" type="datetime-local" required />
            </div>
            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Select name="duration" defaultValue="60">
                <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                  <SelectItem value="90">90 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="meetingUrl">Meeting URL (optional)</Label>
              <Input id="meetingUrl" name="meetingUrl" placeholder="e.g., https://meet.google.com/xyz-abc-def" />
            </div>
            <Button type="submit" disabled={isScheduling}>{isScheduling ? "Scheduling..." : "Schedule Interview"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
