'use client'

import type { JobSeeker, Skill, Experience, Education } from "@prisma/client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { SkeletonList } from "@/components/ui/skeleton"
import { useConversation } from "@/context/ConversationContext"
import {
  Search,
  Filter,
  MapPin,
  DollarSign,
  Clock,
  Star,
  Eye,
  MessageSquare,
  Calendar,
  User
} from "lucide-react"

type Candidate = JobSeeker & {
  user: { id: string; name: string | null; image: string | null; email: string | null };
  skills: { skill: Skill, level: string }[];
  experiences: Experience[];
  educations: Education[];
}

export default function CompanyCandidates() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)

  const [searchQuery, setSearchQuery] = useState("")
  const [locationFilter, setLocationFilter] = useState("all")
  const [experienceFilter, setExperienceFilter] = useState("all")
  const [salaryFilter, setSalaryFilter] = useState("")

  const { setNewConversationInfo } = useConversation();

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

    fetchCandidates()
  }, [session, status, router, searchQuery, locationFilter, experienceFilter])

  const fetchCandidates = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (searchQuery) params.append("search", searchQuery)
    if (locationFilter && locationFilter !== "all") params.append("location", locationFilter)
    if (experienceFilter && experienceFilter !== "all") params.append("experienceLevel", experienceFilter)

    try {
      const response = await fetch(`/api/candidates?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setCandidates(data)
      } else {
        console.error("Failed to fetch candidates")
      }
    } catch (error) {
      console.error("Error fetching candidates:", error)
    } finally {
      setLoading(false)
    }
  }

  const getAvailabilityBadge = (availability: string) => {
    switch (availability) {
      case "ACTIVELY_SEARCHING":
        return <Badge className="bg-green-100 text-green-700">Actively Searching</Badge>
      case "OPEN":
        return <Badge className="bg-blue-100 text-blue-700">Open to Opportunities</Badge>
      case "NOT_LOOKING":
        return <Badge className="bg-gray-100 text-gray-700">Not Looking</Badge>
      default:
        return <Badge variant="secondary">{availability}</Badge>
    }
  }

  const handleStartConversation = (candidate: Candidate) => {
    setNewConversationInfo({
      candidateId: candidate.user.id,
      name: candidate.user.name,
      avatar: candidate.user.image,
      // Since we don't have a specific application here, we can't pass an ID.
    });
    router.push('/dashboard/company/messages');
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="company" />
        <main className="container mx-auto px-4 py-8">
          <SkeletonList count={6} />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="company" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Find Candidates</h1>
          <p className="text-muted-foreground">Discover and connect with talented professionals</p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6 modern-card">
          <CardHeader>
            <CardTitle>Search & Filter Candidates</CardTitle>
            <CardDescription>
              Use filters to find the perfect candidates for your roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, title, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 input-modern"
                />
              </div>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="input-modern">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="San Francisco">San Francisco, CA</SelectItem>
                  <SelectItem value="New York">New York, NY</SelectItem>
                  <SelectItem value="Seattle">Seattle, WA</SelectItem>
                  <SelectItem value="Austin">Austin, TX</SelectItem>
                  <SelectItem value="Los Angeles">Los Angeles, CA</SelectItem>
                  <SelectItem value="Remote">Remote</SelectItem>
                </SelectContent>
              </Select>
              <Select value={experienceFilter} onValueChange={setExperienceFilter}>
                <SelectTrigger className="input-modern">
                  <SelectValue placeholder="Experience Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="1-2">1-2 years</SelectItem>
                  <SelectItem value="3-5">3-5 years</SelectItem>
                  <SelectItem value="5plus">5+ years</SelectItem>
                  <SelectItem value="6plus">6+ years</SelectItem>
                </SelectContent>
              </Select>
              <Select value={salaryFilter} onValueChange={setSalaryFilter}>
                <SelectTrigger className="input-modern">
                  <SelectValue placeholder="Salary Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ranges</SelectItem>
                  <SelectItem value="60-90">$60k - $90k</SelectItem>
                  <SelectItem value="90-120">$90k - $120k</SelectItem>
                  <SelectItem value="120-150">$120k - $150k</SelectItem>
                  <SelectItem value="150plus">$150k+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-muted-foreground">
            Showing {candidates.length} candidates
          </p>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
          </div>
        </div>

        {/* Candidates List */}
        <div className="space-y-4">
          {candidates.map((candidate) => (
            <Card key={candidate.id} className="modern-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={candidate.user.image || ""} />
                      <AvatarFallback className="text-lg">
                        {candidate.user.name?.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-semibold text-foreground mb-1">
                            {candidate.user.name}
                          </h3>
                          <p className="text-muted-foreground mb-2">{candidate.title}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getAvailabilityBadge(candidate.availability)}
                          <Button variant="ghost" size="sm">
                            <Star className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          {candidate.location}
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {candidate.experienceLevel}
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-1" />
                          {candidate.salaryMin && candidate.salaryMax ? `$${candidate.salaryMin/1000}k - $${candidate.salaryMax/1000}k` : 'Not specified'}
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {candidate.bio || 'No bio provided.'}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {candidate.skills.slice(0, 6).map(({ skill }) => (
                          <Badge key={skill.id} variant="outline" className="text-xs">
                            {skill.name}
                          </Badge>
                        ))}
                        {candidate.skills.length > 6 && (
                          <Badge variant="outline" className="text-xs">
                            +{candidate.skills.length - 6} more
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Profile
                          </Button>
                          <Button size="sm" className="btn-gradient" onClick={() => handleStartConversation(candidate)}>
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Message
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        {candidates.length > 0 && (
          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Load More Candidates
            </Button>
          </div>
        )}

        {/* No Results */}
        {!loading && candidates.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <User className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No candidates found</h3>
              <p className="text-slate-600 mb-4">
                Try adjusting your search criteria or filters to find more candidates
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("")
                  setLocationFilter("")
                  setExperienceFilter("")
                  setSalaryFilter("")
                }}
              >
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
