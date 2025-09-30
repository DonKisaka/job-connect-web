'use client'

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

export default function CompanyCandidates() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [experienceFilter, setExperienceFilter] = useState("")
  const [salaryFilter, setSalaryFilter] = useState("")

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

  const candidates = [
    {
      id: 1,
      name: "Sarah Johnson",
      title: "Senior Frontend Developer",
      location: "San Francisco, CA",
      experience: "5+ years",
      skills: ["React", "TypeScript", "Node.js", "GraphQL", "AWS"],
      availability: "ACTIVELY_SEARCHING",
      salaryRange: "$120k - $150k",
      image: null,
      bio: "Passionate frontend developer with 5+ years of experience building scalable web applications. Love working with React and modern JavaScript frameworks.",
      lastActive: "2 hours ago",
      profileViews: 45,
      responseRate: "95%"
    },
    {
      id: 2,
      name: "Michael Chen",
      title: "Full Stack Engineer",
      location: "Remote",
      experience: "3+ years",
      skills: ["Python", "Django", "React", "PostgreSQL", "Docker"],
      availability: "OPEN",
      salaryRange: "$90k - $120k",
      image: null,
      bio: "Full stack developer with expertise in Python and React. Experienced in building end-to-end web applications and working with distributed teams.",
      lastActive: "1 day ago",
      profileViews: 32,
      responseRate: "88%"
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      title: "UX/UI Designer & Developer",
      location: "New York, NY",
      experience: "4+ years",
      skills: ["Figma", "Adobe XD", "React", "CSS/SCSS", "Prototyping"],
      availability: "OPEN",
      salaryRange: "$80k - $110k",
      image: null,
      bio: "Designer-developer hybrid with strong skills in both UX design and frontend development. Love creating beautiful and functional user experiences.",
      lastActive: "3 hours ago",
      profileViews: 28,
      responseRate: "92%"
    },
    {
      id: 4,
      name: "David Kim",
      title: "Backend Developer",
      location: "Seattle, WA",
      experience: "6+ years",
      skills: ["Java", "Spring Boot", "Microservices", "Kubernetes", "MySQL"],
      availability: "ACTIVELY_SEARCHING",
      salaryRange: "$130k - $160k",
      image: null,
      bio: "Senior backend developer specializing in microservices architecture and cloud-native applications. Experienced in leading technical teams.",
      lastActive: "5 hours ago",
      profileViews: 52,
      responseRate: "90%"
    },
    {
      id: 5,
      name: "Lisa Wang",
      title: "DevOps Engineer",
      location: "Austin, TX",
      experience: "4+ years",
      skills: ["AWS", "Terraform", "Jenkins", "Docker", "Monitoring"],
      availability: "OPEN",
      salaryRange: "$110k - $140k",
      image: null,
      bio: "DevOps engineer passionate about automation and infrastructure as code. Experience with cloud platforms and CI/CD pipelines.",
      lastActive: "1 hour ago",
      profileViews: 38,
      responseRate: "85%"
    },
    {
      id: 6,
      name: "James Wilson",
      title: "Mobile Developer",
      location: "Los Angeles, CA",
      experience: "3+ years",
      skills: ["React Native", "Swift", "Kotlin", "Firebase", "Redux"],
      availability: "ACTIVELY_SEARCHING",
      salaryRange: "$95k - $125k",
      image: null,
      bio: "Mobile developer with experience in both native and cross-platform development. Passionate about creating smooth user experiences on mobile devices.",
      lastActive: "4 hours ago",
      profileViews: 25,
      responseRate: "93%"
    }
  ]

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

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = searchQuery === "" ||
      candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesLocation = locationFilter === "" || candidate.location.includes(locationFilter)
    const matchesExperience = experienceFilter === "" || candidate.experience.includes(experienceFilter)

    return matchesSearch && matchesLocation && matchesExperience
  })

  if (status === "loading") {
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
                  <SelectItem value="">All Locations</SelectItem>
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
                  <SelectItem value="">All Levels</SelectItem>
                  <SelectItem value="1-2">1-2 years</SelectItem>
                  <SelectItem value="3-5">3-5 years</SelectItem>
                  <SelectItem value="5+">5+ years</SelectItem>
                  <SelectItem value="6+">6+ years</SelectItem>
                </SelectContent>
              </Select>
              <Select value={salaryFilter} onValueChange={setSalaryFilter}>
                <SelectTrigger className="input-modern">
                  <SelectValue placeholder="Salary Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Ranges</SelectItem>
                  <SelectItem value="60-90">$60k - $90k</SelectItem>
                  <SelectItem value="90-120">$90k - $120k</SelectItem>
                  <SelectItem value="120-150">$120k - $150k</SelectItem>
                  <SelectItem value="150+">$150k+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-muted-foreground">
            Showing {filteredCandidates.length} of {candidates.length} candidates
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
          {filteredCandidates.map((candidate) => (
            <Card key={candidate.id} className="modern-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={candidate.image || ""} />
                      <AvatarFallback className="text-lg">
                        {candidate.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-semibold text-foreground mb-1">
                            {candidate.name}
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
                          {candidate.experience}
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-1" />
                          {candidate.salaryRange}
                        </div>
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          {candidate.responseRate} response rate
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {candidate.bio}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {candidate.skills.slice(0, 6).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.skills.length > 6 && (
                          <Badge variant="outline" className="text-xs">
                            +{candidate.skills.length - 6} more
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center space-x-4 text-xs text-slate-500">
                          <span>Last active {candidate.lastActive}</span>
                          <span>•</span>
                          <span>{candidate.profileViews} profile views</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Profile
                          </Button>
                          <Button variant="outline" size="sm">
                            <Calendar className="w-4 h-4 mr-2" />
                            Schedule Interview
                          </Button>
                          <Button size="sm" className="btn-gradient">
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
        {filteredCandidates.length > 0 && (
          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Load More Candidates
            </Button>
          </div>
        )}

        {/* No Results */}
        {filteredCandidates.length === 0 && (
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
