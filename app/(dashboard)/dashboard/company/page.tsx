"use client"

import { useSession } from "next-auth/react"
import type { JobSeeker, Skill } from "@prisma/client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { 
  Building, 
  Search, 
  MessageSquare, 
  Calendar, 
  Plus,
  Users,
  Eye,
  Filter,
  Star,
  MapPin,
  DollarSign,
  Clock,
  Briefcase,
  GraduationCap
} from "lucide-react"
import Link from "next/link"
import { SkeletonList } from "@/components/ui/skeleton"

interface CompanyProfile {
  name?: string
  industry?: string
  size?: string
  location?: string
  website?: string
  logoUrl?: string | null
}

type Candidate = Omit<JobSeeker, 'experiences' | 'educations'> & {
  user: { name: string | null; image: string | null }
  skills: { skill: Skill, level: string }[]
  experiences: { id: string; title: string; company: string; startDate: string; endDate: string | null }[]
  educations: { id: string; institution: string; degree: string; endDate: string | null }[]
}

interface DashboardStats {
  activeJobs: number
  totalApplications: number
  interviewsToday: number
  unreadMessages: number
}

export default function CompanyDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profile, setProfile] = useState<CompanyProfile | null>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    activeJobs: 0, totalApplications: 0, interviewsToday: 0, unreadMessages: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)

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

    // Fetch profile and candidates data
    fetchData()
  }, [session, status, router])

  const fetchData = async () => {
    try {
      const [profileResponse, candidatesResponse, statsResponse] = await Promise.all([
        fetch("/api/profile/company"),
        fetch(`/api/candidates?search=${searchQuery}`),
        fetch("/api/dashboard")
      ])

      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        setProfile(profileData)
      }
  
      if (candidatesResponse.ok) {
        const candidatesData = await candidatesResponse.json()
        setCandidates(candidatesData)
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [searchQuery])

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="company" />
        <main className="container mx-auto px-4 py-8">
          <SkeletonList />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="company" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">
            Welcome back, {profile?.name || session?.user?.name}!
          </h1>
          <p className="text-muted-foreground">Find and connect with top talent for your company.</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Company Overview */}
          <div className="lg:col-span-1">
            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Company Profile
                  <Link href="/dashboard/company/profile">
                    <Button variant="ghost" size="sm">
                      <Building className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <Avatar className="h-28 w-28 mx-auto mb-2 rounded-lg">
                    <AvatarImage src={profile?.logoUrl || ""} alt={profile?.name || "Company Logo"} />
                    <AvatarFallback className="rounded-lg bg-primary/10">
                      <Building className="w-10 h-10 text-primary" />
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-lg text-foreground">{profile?.name || session?.user?.name}</h3>
                  <p className="text-muted-foreground">{profile?.industry || "Add industry"}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="w-4 h-4 mr-2" />
                    {profile?.size || "Add company size"}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mr-2" />
                    {profile?.location || "Add location"}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Building className="w-4 h-4 mr-2" />
                    {profile?.website || "Add website"}
                  </div>
                </div>

                <Link href="/dashboard/company/profile">
                  <Button className="w-full mt-3 mb-2 btn-gradient" >
                    <Plus className="w-4 h-4 mr-2" />
                    Complete Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Active Jobs</div>
                <div className="text-2xl font-bold text-foreground">{stats.activeJobs}</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Applications</div>
                <div className="text-2xl font-bold text-foreground">{stats.totalApplications}</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Interviews</div>
                <div className="text-2xl font-bold text-foreground">{stats.interviewsToday}</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Messages</div>
                <div className="text-2xl font-bold text-foreground">{stats.unreadMessages}</div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="candidates" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="candidates">Find Candidates</TabsTrigger>
                <TabsTrigger value="jobs">My Jobs</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
                <TabsTrigger value="interviews">Interviews</TabsTrigger>
              </TabsList>

              <TabsContent value="candidates" className="space-y-6">
                {/* Search and Filters */}
                <Card className="modern-card">
                  <CardHeader>
                    <CardTitle>Find the Perfect Candidates</CardTitle>
                    <CardDescription>
                      Search and filter through our talent pool
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search by skills, title, or location..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 input-modern"
                          />
                        </div>
                      </div>
                      <div className="mt-3 md:mt-0 flex items-center space-x-2">
                        <Button variant="outline" className="flex items-center">
                          <Filter className="w-4 h-4 mr-2" />
                          Filters
                        </Button>
                        <Button variant="ghost" size="sm">Advanced</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Candidates List */}
                <div className="space-y-4">
                  {candidates.map((candidate) => (
                    <Card key={candidate.id} className="modern-card hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={candidate.user.image || ""} />
                              <AvatarFallback>
                                {candidate.user.name?.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h3 className="font-semibold text-lg text-foreground">{candidate.user.name}</h3>
                                {candidate.availability === "ACTIVELY_SEARCHING" && (
                                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                                    Actively Searching
                                  </Badge>
                                )}
                              </div>
                              <p className="text-muted-foreground mb-2">{candidate.title || 'Title not specified'}</p>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                                <div className="flex items-center">
                                  <MapPin className="w-4 h-4 mr-1" />
                                  {candidate.location || 'Location not specified'}
                                </div>
                                <div className="flex items-center">
                                  <Clock className="w-4 h-4 mr-1" />
                                  {candidate.experienceLevel || 'Experience not specified'}
                                </div>
                                <div className="flex items-center">
                                  <DollarSign className="w-4 h-4 mr-1" />
                                  {candidate.salaryMin && candidate.salaryMax
                                    ? `$${candidate.salaryMin / 1000}k - $${candidate.salaryMax / 1000}k`
                                    : 'Salary not specified'
                                  }
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {candidate.skills.map(({ skill }, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {skill.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm">
                              <Star className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedCandidate(candidate)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Profile
                            </Button>
                            <Link href={`/dashboard/company/messages?candidate=${candidate.id}`}>
                              <Button size="sm" className="btn-gradient">
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Message
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Load More */}
                <div className="text-center">
                  <Link href="/dashboard/company/candidates"><Button variant="outline" className="px-6">View All Candidates</Button></Link>
                </div>
              </TabsContent>

              <TabsContent value="jobs">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Job Postings
                      <Link href="/dashboard/company/jobs/new">
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Post New Job
                        </Button>
                      </Link>
                    </CardTitle>
                    <CardDescription>
                      Manage your job postings and applications
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Building className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <p className="text-slate-600">No job postings yet</p>
                      <p className="text-sm text-slate-500 mt-1">
                        Create your first job posting to start receiving applications
                      </p>
                      <Link href="/dashboard/company/jobs/new">
                        <Button className="mt-4">
                          <Plus className="w-4 h-4 mr-2" />
                          Post Your First Job
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="messages">
                <Card>
                  <CardHeader>
                    <CardTitle>Messages</CardTitle>
                    <CardDescription>
                      Direct messages with candidates
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <MessageSquare className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <p className="text-slate-600">No messages yet</p>
                      <p className="text-sm text-slate-500 mt-1">
                        Start conversations with candidates you&apos;re interested in
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="interviews">
                <Card>
                  <CardHeader>
                    <CardTitle>Interviews</CardTitle>
                    <CardDescription>
                      Scheduled and upcoming interviews
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <p className="text-slate-600">No interviews scheduled</p>
                      <p className="text-sm text-slate-500 mt-1">
                        Scheduled interviews will appear here
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {selectedCandidate && (
          <Dialog open={!!selectedCandidate} onOpenChange={(isOpen) => !isOpen && setSelectedCandidate(null)}>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <div className="flex items-start space-x-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={selectedCandidate.user.image || ""} />
                    <AvatarFallback>
                      {selectedCandidate.user.name?.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-2xl">{selectedCandidate.user.name}</DialogTitle>
                    <DialogDescription>{selectedCandidate.title}</DialogDescription>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
                      <div className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{selectedCandidate.location}</div>
                      <div className="flex items-center"><Clock className="w-4 h-4 mr-1" />{selectedCandidate.experienceLevel}</div>
                    </div>
                  </div>
                </div>
              </DialogHeader>
              <div className="py-4 space-y-6 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                  <h4 className="font-semibold mb-2">About</h4>
                  <p className="text-sm text-muted-foreground">{selectedCandidate.bio}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills.map(({ skill, level }) => (
                      <Badge key={skill.id} variant="secondary" className="text-xs">
                        {skill.name} <span className="text-muted-foreground/70 ml-1.5 capitalize">({level.toLowerCase()})</span>
                      </Badge>
                    ))}
                  </div>
                </div>

                {selectedCandidate.experiences?.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center"><Briefcase className="w-4 h-4 mr-2" />Work Experience</h4>
                    <div className="space-y-3">
                      {selectedCandidate.experiences.map((exp: any) => (
                        <div key={exp.id} className="text-sm">
                          <p className="font-medium">{exp.title} at {exp.company}</p>
                          <p className="text-xs text-muted-foreground">{new Date(exp.startDate).getFullYear()} - {exp.endDate ? new Date(exp.endDate).getFullYear() : 'Present'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCandidate.educations?.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center"><GraduationCap className="w-4 h-4 mr-2" />Education</h4>
                    <div className="space-y-3">
                      {selectedCandidate.educations.map((edu: any) => (
                        <div key={edu.id} className="text-sm">
                          <p className="font-medium">{edu.institution}</p>
                          <p className="text-xs text-muted-foreground">{edu.degree} {edu.endDate ? `(${new Date(edu.endDate).getFullYear()})` : ''}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}

      </div>
    </div>
  )
}
