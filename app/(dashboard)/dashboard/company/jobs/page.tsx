"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { 
  Plus, 
  MapPin,
  DollarSign,
  Clock,
  Users,
  Eye,
  Edit,
  Trash2,
  Building,
  Calendar,
  MoreVertical
} from "lucide-react"

export default function CompanyJobs() {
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

  // Mock jobs data
  const activeJobs = [
    {
      id: 1,
      title: "Senior Frontend Developer",
      location: "San Francisco, CA",
      type: "Full-time",
      remote: "Hybrid",
      salary: "$120k - $150k",
      postedDate: "2025-09-20",
      applications: 24,
      views: 156,
      status: "active",
      description: "We're looking for a senior frontend developer to join our growing team and help build the next generation of our platform.",
      requirements: ["5+ years React experience", "TypeScript", "Team leadership"],
      department: "Engineering"
    },
    {
      id: 2,
      title: "Full Stack Developer",
      location: "Remote",
      type: "Full-time",
      remote: "Remote",
      salary: "$90k - $120k",
      postedDate: "2025-09-18",
      applications: 18,
      views: 89,
      status: "active",
      description: "Join our fast-growing startup as a full stack developer and help shape our product direction.",
      requirements: ["React", "Node.js", "PostgreSQL"],
      department: "Engineering"
    },
    {
      id: 3,
      title: "UX/UI Designer",
      location: "New York, NY",
      type: "Full-time",
      remote: "On-site",
      salary: "$80k - $110k",
      postedDate: "2025-09-15",
      applications: 31,
      views: 203,
      status: "active",
      description: "We're seeking a talented UX/UI designer to help create beautiful and intuitive user experiences.",
      requirements: ["Figma", "User research", "Prototyping"],
      department: "Design"
    }
  ]

  const draftJobs = [
    {
      id: 4,
      title: "Backend Developer",
      location: "Seattle, WA",
      type: "Full-time",
      remote: "Hybrid",
      salary: "$110k - $140k",
      postedDate: null,
      applications: 0,
      views: 0,
      status: "draft",
      description: "Looking for a backend developer to help scale our infrastructure and build robust APIs.",
      requirements: ["Python", "Django", "AWS"],
      department: "Engineering"
    }
  ]

  const closedJobs = [
    {
      id: 5,
      title: "Product Manager",
      location: "Austin, TX",
      type: "Full-time",
      remote: "Hybrid",
      salary: "$130k - $160k",
      postedDate: "2025-09-01",
      applications: 45,
      views: 234,
      status: "closed",
      description: "We were looking for a product manager to lead our product strategy and roadmap.",
      requirements: ["5+ years PM experience", "Technical background", "Leadership"],
      department: "Product",
      closedReason: "Position filled"
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-700">Active</Badge>
      case "draft":
        return <Badge className="bg-yellow-100 text-yellow-700">Draft</Badge>
      case "closed":
        return <Badge className="bg-gray-100 text-gray-700">Closed</Badge>
      case "paused":
        return <Badge className="bg-orange-100 text-orange-700">Paused</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getRemoteBadge = (remote: string) => {
    switch (remote) {
      case "Remote":
        return <Badge variant="outline" className="text-blue-600 border-blue-200">Remote</Badge>
      case "Hybrid":
        return <Badge variant="outline" className="text-purple-600 border-purple-200">Hybrid</Badge>
      case "On-site":
        return <Badge variant="outline" className="text-gray-600 border-gray-200">On-site</Badge>
      default:
        return <Badge variant="outline">{remote}</Badge>
    }
  }

  if (status === "loading") {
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
      <DashboardNav userType="company" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Job Postings</h1>
            <p className="text-muted-foreground">Manage your job postings and track applications</p>
          </div>
          <Button className="btn-gradient">
            <Plus className="w-4 h-4 mr-2" />
            Post New Job
          </Button>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="modern-card p-1">
            <TabsTrigger value="active">Active ({activeJobs.length})</TabsTrigger>
            <TabsTrigger value="drafts">Drafts ({draftJobs.length})</TabsTrigger>
            <TabsTrigger value="closed">Closed ({closedJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {activeJobs.length > 0 ? (
              <div className="space-y-4">
                {activeJobs.map((job) => (
                  <Card key={job.id} className="modern-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-foreground mb-1">
                                {job.title}
                              </h3>
                              <p className="text-muted-foreground mb-2">{job.department}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(job.status)}
                              {getRemoteBadge(job.remote)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            <div className="flex items-center">
                              <Building className="w-4 h-4 mr-1" />
                              {job.type}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salary}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              Posted {new Date(job.postedDate).toLocaleDateString()}
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {job.description}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {job.requirements.slice(0, 4).map((req, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {req}
                              </Badge>
                            ))}
                            {job.requirements.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{job.requirements.length - 4} more
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex items-center space-x-6 text-sm">
                              <div className="flex items-center text-slate-600">
                                <Users className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job.applications}</span>
                                <span className="ml-1">applications</span>
                              </div>
                              <div className="flex items-center text-slate-600">
                                <Eye className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job.views}</span>
                                <span className="ml-1">views</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-2" />
                                View Applications
                              </Button>
                              <Button variant="outline" size="sm">
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </Button>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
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
                  <Building className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-primary dark:text-white mb-2">No active job postings</h3>
                  <p className="text-slate-600 mb-4">
                    Create your first job posting to start receiving applications
                  </p>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Post Your First Job
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="drafts" className="space-y-6">
            {draftJobs.length > 0 ? (
              <div className="space-y-4">
                {draftJobs.map((job) => (
                  <Card key={job.id} className="modern-card hover:shadow-lg transition-shadow border-dashed">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-foreground mb-1">
                                {job.title}
                              </h3>
                              <p className="text-muted-foreground mb-2">{job.department}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(job.status)}
                              {getRemoteBadge(job.remote)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            <div className="flex items-center">
                              <Building className="w-4 h-4 mr-1" />
                              {job.type}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salary}
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {job.description}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {job.requirements.map((req, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {req}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="text-sm text-slate-500">
                              Draft saved - not yet published
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm">
                                <Edit className="w-4 h-4 mr-2" />
                                Continue Editing
                              </Button>
                              <Button size="sm">
                                Publish Job
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="w-4 h-4" />
                              </Button>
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
                  <Building className="w-12 h-12 text-slate-400 mx-auto mb-4" />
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
              <div className="space-y-4">
                {closedJobs.map((job) => (
                  <Card key={job.id} className="modern-card hover:shadow-lg transition-shadow opacity-75">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-semibold text-foreground mb-1">
                                {job.title}
                              </h3>
                              <p className="text-muted-foreground mb-2">{job.department}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(job.status)}
                              {getRemoteBadge(job.remote)}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            <div className="flex items-center">
                              <Building className="w-4 h-4 mr-1" />
                              {job.type}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salary}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              Posted {new Date(job.postedDate).toLocaleDateString()}
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {job.description}
                          </p>

                          <div className="bg-card p-3 rounded-lg mb-4">
                            <p className="text-sm text-muted-foreground">
                              <strong>Closed:</strong> {job.closedReason}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex items-center space-x-6 text-sm">
                              <div className="flex items-center text-slate-600">
                                <Users className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job.applications}</span>
                                <span className="ml-1">applications</span>
                              </div>
                              <div className="flex items-center text-slate-600">
                                <Eye className="w-4 h-4 mr-1" />
                                <span className="font-medium">{job.views}</span>
                                <span className="ml-1">views</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-2" />
                                View Report
                              </Button>
                              <Button variant="outline" size="sm">
                                Repost Job
                              </Button>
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
                  <Building className="w-12 h-12 text-slate-400 mx-auto mb-4" />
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
    </div>
  )
}
