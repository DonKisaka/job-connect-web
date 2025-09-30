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
    title?: string
    location?: string
    salaryMin?: number
    salaryMax?: number
    availability?: "OPEN" | "ACTIVELY_SEARCHING" | "NOT_LOOKING"
    // Add other fields as needed
  }

  const [profile, setProfile] = useState<JobSeekerProfile | null>(null)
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

    // Fetch profile data
    fetchProfile()
  }, [session, status, router])

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/profile/job-seeker")
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setLoading(false)
    }
  }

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
                    <AvatarImage src={session?.user?.image || ""} />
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
                <div className="text-2xl font-bold text-foreground">12</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Messages</div>
                <div className="text-2xl font-bold text-foreground">3</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Interview Requests</div>
                <div className="text-2xl font-bold text-foreground">1</div>
              </div>
              <div className="modern-card p-4 text-center">
                <div className="text-sm text-muted-foreground">Applications</div>
                <div className="text-2xl font-bold text-foreground">5</div>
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
                      <div className="flex items-start space-x-3 p-3 bg-blue-50/60 dark:bg-blue-900/30 rounded-lg">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                        <div>
                          <p className="text-sm font-medium">Profile viewed by TechCorp</p>
                          <p className="text-xs text-muted-foreground">2 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3 p-3 bg-green-50/60 dark:bg-green-900/20 rounded-lg">
                        <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                        <div>
                          <p className="text-sm font-medium">New message from StartupXYZ</p>
                          <p className="text-xs text-muted-foreground">1 day ago</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3 p-3 bg-orange-50/60 dark:bg-orange-900/20 rounded-lg">
                        <div className="w-2 h-2 bg-orange-600 rounded-full mt-2"></div>
                        <div>
                          <p className="text-sm font-medium">Interview scheduled with InnovateLab</p>
                          <p className="text-xs text-muted-foreground">3 days ago</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recommended Actions */}
                <Card className="modern-card">
                  <CardHeader>
                    <CardTitle>Recommended Actions</CardTitle>
                    <CardDescription>
                      Complete these steps to improve your profile
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <User className="w-5 h-5 text-primary" />
                          <span className="text-sm">Add a professional photo</span>
                        </div>
                        <Link href="/dashboard/job-seeker/profile">
                          <Button size="sm" className="btn-gradient">Add</Button>
                        </Link>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Building className="w-5 h-5 text-primary" />
                          <span className="text-sm">Add work experience</span>
                        </div>
                        <Link href="/dashboard/job-seeker/profile">
                          <Button size="sm" className="btn-gradient">Add</Button>
                        </Link>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Plus className="w-5 h-5 text-primary" />
                          <span className="text-sm">Add skills and expertise</span>
                        </div>
                        <Link href="/dashboard/job-seeker/profile">
                          <Button size="sm" className="btn-gradient">Add</Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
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
