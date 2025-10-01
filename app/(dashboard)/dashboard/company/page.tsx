"use client"

import { useSession } from "next-auth/react"
import type { JobSeeker, Skill, Company } from "@prisma/client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { 
  Building, 
  MessageSquare, 
  Calendar, 
  Plus,
  Briefcase,
  Users,
  MapPin,
  DollarSign,
  Clock,
  Pencil,
  CheckCircle
} from "lucide-react"
import Link from "next/link"
import { SkeletonList } from "@/components/ui/skeleton"

type Candidate = Omit<JobSeeker, 'experiences' | 'educations'> & {
  user: { id: string; name: string | null; image: string | null }
  skills: { skill: Skill, level: string }[]
  experiences: { id: string; title: string; company: string; startDate: string; endDate: string | null }[]
  educations: { id: string; institution: string; degree: string; endDate: string | null }[]
}

interface DashboardStats {
  activeJobs: number
  totalApplications: number
  interviewsToday: number
  unreadMessages: number
  positionsClosed?: number
}

export default function CompanyDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profile, setProfile] = useState<Partial<Company> | null>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    activeJobs: 0, totalApplications: 0, interviewsToday: 0, unreadMessages: 0, positionsClosed: 0
  })
  const [loading, setLoading] = useState(true)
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

    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [profileResponse, candidatesResponse, statsResponse] = await Promise.all([
          fetch("/api/profile/company"),
          fetch(`/api/candidates`),
          fetch("/api/dashboard")
        ]);

        if (profileResponse.ok) setProfile(await profileResponse.json());
        if (candidatesResponse.ok) setCandidates(await candidatesResponse.json());
        if (statsResponse.ok) setStats(await statsResponse.json());

      } catch (error) {
        console.error("Error fetching initial data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [session, status, router])

  const calculateProfileCompletion = () => {
    if (!profile) return 0;

    const fieldsToCheck: (keyof Company)[] = [
      'logoUrl', 'name', 'description', 'industry', 'size', 'location', 'website'
    ];

    const completedFields = fieldsToCheck.filter(field => !!profile[field]).length;

    return Math.round((completedFields / fieldsToCheck.length) * 100);
  }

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

  const profileCompletion = calculateProfileCompletion()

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

        <div className="grid lg:grid-cols-3 gap-8">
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
                    {profile?.location || "Add company location"}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Building className="w-4 h-4 mr-2" />
                    {profile?.website || "Add website"}
                  </div>
                </div>

                <Link href="/dashboard/company/profile">
                  {profileCompletion < 100 ? (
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

            {/* Quick Stats */}
            <Card className="modern-card mt-8">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/dashboard/company/jobs/new"><Button className="w-full btn-gradient"><Plus className="w-4 h-4 mr-2" />Post a New Job</Button></Link>
                <Link href="/dashboard/company/candidates"><Button variant="outline" className="w-full"><Users className="w-4 h-4 mr-2" />Find Candidates</Button></Link>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Analytics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="modern-card bg-blue-50/50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">Active Jobs</CardTitle>
                  <Briefcase className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-blue-900 dark:text-blue-100">{stats.activeJobs}</div></CardContent>
              </Card>
              <Card className="modern-card bg-purple-50/50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200">Applications</CardTitle>
                  <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-purple-900 dark:text-purple-100">{stats.totalApplications}</div></CardContent>
              </Card>
              <Card className="modern-card bg-orange-50/50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-200">Interviews Today</CardTitle>
                  <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-orange-900 dark:text-orange-100">{stats.interviewsToday}</div></CardContent>
              </Card>
              <Card className="modern-card bg-green-50/50 dark:bg-green-900/20 border-green-200 dark:border-green-800/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">Positions Closed</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold text-green-900 dark:text-green-100">{stats.positionsClosed || 0}</div></CardContent>
              </Card>
            </div>

            {/* Recent Activity / Candidates */}
            <Card className="modern-card">
              <CardHeader>
                <CardTitle>Recently Active Candidates</CardTitle>
                <CardDescription>Candidates who have recently updated their profile or applied.</CardDescription>
              </CardHeader>
              <CardContent>
                {/* This would be populated by a more specific API call in a real app */}
                <p className="text-center text-muted-foreground py-8">Feature coming soon: See a list of recently active candidates here.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
