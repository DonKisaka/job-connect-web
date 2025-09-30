"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { 
  User, 
  MessageSquare, 
  Calendar, 
  Plus,
  Eye,
  EyeOff,
  MapPin,
  DollarSign,
  Clock,
  Building,
  FileText
} from "lucide-react"
import Link from "next/link"
import { SkeletonList } from "@/components/ui/skeleton"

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
    workExperiences?: any[]
    skills?: any[]
  }

  type DashboardStats = {
    profileViews: number
    messages: number
    interviewRequests: number
    applications: number
  }

  type Activity = {
    id: string
    type: 'PROFILE_VIEW' | 'MESSAGE' | 'INTERVIEW'
    companyName: string
    timestamp: string
    description: string
  }

  const [profile, setProfile] = useState<JobSeekerProfile | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    profileViews: 0,
    messages: 0,
    interviewRequests: 0,
    applications: 0,
  })
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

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
        const response = await fetch("/api/dashboard/job-seeker")
        if (response.ok) {
          const data = await response.json()
          setProfile(data.profile)
          setStats(data.stats)
          setActivities(data.activities)
        } else {
          console.error("Failed to fetch dashboard data")
        }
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

  const RecommendedActions = ({ profile }: { profile: JobSeekerProfile | null }) => {
    const actions = []
    if (!profile?.image) {
      actions.push({ icon: User, text: "Add a professional photo", link: "/dashboard/job-seeker/profile" })
    }
    if (!profile?.workExperiences || profile.workExperiences.length === 0) {
      actions.push({ icon: Building, text: "Add work experience", link: "/dashboard/job-seeker/profile" })
    }
    if (!profile?.skills || profile.skills.length === 0) {
      actions.push({ icon: Plus, text: "Add skills and expertise", link: "/dashboard/job-seeker/profile" })
    }

    if (actions.length === 0) {
      return null
    }

    return (
      <Card className="modern-card">
        <CardHeader>
          <CardTitle>Recommended Actions</CardTitle>
          <CardDescription>
            Complete these steps to improve your profile
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {actions.map((action, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <action.icon className="w-5 h-5 text-primary" />
                  <span className="text-sm">{action.text}</span>
                </div>
                <Link href={action.link}>
                  <Button size="sm" className="btn-gradient">Add</Button>
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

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
            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Profile Overview
                  <Link href="/dashboard/job-seeker/profile">
                    <Button variant="ghost" size="sm">
                      <User className="w-4 h-4" />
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
                  <Button className="w-full btn-gradient" >
                    <Plus className="w-4 h-4 mr-2" />
                    Complete Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Profile Views</div>
                <div className="text-2xl font-bold text-foreground">{stats.profileViews}</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Messages</div>
                <div className="text-2xl font-bold text-foreground">{stats.messages}</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Interview Requests</div>
                <div className="text-2xl font-bold text-foreground">{stats.interviewRequests}</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Applications</div>
                <div className="text-2xl font-bold text-foreground">{stats.applications}</div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
                <TabsTrigger value="interviews">Interviews</TabsTrigger>
                <TabsTrigger value="applications">Applications</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Recent Activity */}
                <Card className="modern-card">
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>
                      Your latest interactions and updates
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {activities.length > 0 ? (
                        activities.map((activity) => {
                          const colors = {
                            PROFILE_VIEW: "bg-blue-50/60 dark:bg-blue-900/30",
                            MESSAGE: "bg-green-50/60 dark:bg-green-900/20",
                            INTERVIEW: "bg-orange-50/60 dark:bg-orange-900/20",
                          };
                          const dotColors = {
                            PROFILE_VIEW: "bg-blue-600",
                            MESSAGE: "bg-green-600",
                            INTERVIEW: "bg-orange-600",
                          };
                          return (
                            <div key={activity.id} className={`flex items-start space-x-3 p-3 ${colors[activity.type]} rounded-lg`}>
                              <div className={`w-2 h-2 ${dotColors[activity.type]} rounded-full mt-2`}></div>
                              <div>
                                <p className="text-sm font-medium">{activity.description}</p>
                                <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No recent activity.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <RecommendedActions profile={profile} />
              </TabsContent>

              <TabsContent value="messages">
                <Card>
                  <CardHeader>
                    <CardTitle>Messages</CardTitle>
                    <CardDescription>
                      Direct messages from companies and recruiters
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <MessageSquare className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <p className="text-slate-600">No messages yet</p>
                      <p className="text-sm text-slate-500 mt-1">
                        Companies will be able to message you directly once your profile is complete
                      </p>
                      <Link href="/dashboard/job-seeker/profile">
                        <Button className="mt-4" variant="outline">
                          Complete Profile
                        </Button>
                      </Link>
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
                        Interview requests will appear here
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="applications">
                <Card>
                  <CardHeader>
                    <CardTitle>Applications</CardTitle>
                    <CardDescription>
                      Track your job applications and their status
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <p className="text-slate-600">No applications yet</p>
                      <p className="text-sm text-slate-500 mt-1">
                        Your applications will be tracked here
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
