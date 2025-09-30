"use client"

import type { Company } from "@prisma/client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { ImageUpload } from "@/components/ui/image-upload"
import { SkeletonList } from "@/components/ui/skeleton"
import {
  Building,
  Save,
  Plus,  
  Users,
  Award,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react"

type CompanyProfileData = Company;

export default function CompanyProfile() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [formData, setFormData] = useState<CompanyProfileData | null>(null)

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push("/auth/signin"); return }
    if (session.user.role !== "COMPANY") { router.push("/dashboard/job-seeker"); return }
    fetchProfile()
  }, [session, status, router])

  const fetchProfile = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/profile/company')
      if (response.ok) {
        const data = await response.json()
        setFormData(data)
      } else {
        console.error("Failed to fetch company profile")
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof CompanyProfileData, value: unknown) => {
    if (!formData) return
    setFormData(prev => ({ ...prev!, [field]: value }))
  }

  const calculateProfileCompletion = () => {
    if (!formData) return 0
    let completed = 0
    const total = 6
    if (formData.logoUrl) completed++
    if (formData.name) completed++
    if (formData.description) completed++
    if (formData.industry) completed++
    if (formData.size) completed++
    if (formData.website) completed++
    return Math.round((completed / total) * 100)
  }

  const handleSave = async () => {
    if (!formData) return
    setIsSaving(true)
    try {
      const response = await fetch('/api/profile/company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Send the form data directly. The base64 string will be handled by the API.
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert('Company profile saved successfully!')
        fetchProfile()
      } else {
        alert('Failed to save profile.')
      }
    } catch (e) { 
      console.error(e)
      alert('Error saving profile.') 
    }
    setIsSaving(false)
  }

  const profileCompletion = calculateProfileCompletion()

  if (status === "loading" || isLoading || !formData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <DashboardNav userType="company" />
        <main className="container mx-auto px-4 py-8"><SkeletonList count={4} /></main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <DashboardNav userType="company" />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Company Profile</h1>
            <p className="text-muted-foreground">Manage your company information and attract top talent</p>
          </div>
          <div className="flex items-center space-x-3">            
            <div className="flex items-center space-x-2">
            <Button onClick={handleSave} disabled={isSaving} className="btn-gradient">
              {isSaving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2"/>}
              Save Profile
            </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Card className="modern-card sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary"/> Profile Strength</CardTitle>
                <CardDescription>Complete your profile to attract more candidates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-center">
                <div className="text-3xl font-bold text-primary">{profileCompletion}%</div>
                <Progress value={profileCompletion} />
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2"><span>{formData.logoUrl ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}</span><span>Company Logo</span></div>
                  <div className="flex items-center gap-2"><span>{formData.description ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}</span><span>Company Description</span></div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="lg:col-span-3 space-y-6">
            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Building className="w-5 h-5 text-primary"/> Company Information</CardTitle>
                <CardDescription>Basic details about your company</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <Label className="text-sm mb-2 block">Company Logo</Label>
                    <ImageUpload value={formData.logoUrl || undefined} onChange={(v)=>handleInputChange('logoUrl', v)} onRemove={()=>handleInputChange('logoUrl', null)} type="company" size="lg" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="companyName">Company Name</Label>
                        <Input id="companyName" value={formData.name || ''} onChange={(e)=>handleInputChange('name', e.target.value)} className="input-modern" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Company Description</Label>
                      <Textarea id="description" value={formData.description || ''} onChange={(e)=>handleInputChange('description', e.target.value)} className="input-modern min-h-[100px]" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label>Industry</Label>
                        <Select value={formData.industry || ''} onValueChange={(v)=>handleInputChange('industry', v)}>
                          <SelectTrigger className="input-modern"><SelectValue placeholder="Select industry"/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="technology">Technology</SelectItem>
                            <SelectItem value="finance">Finance</SelectItem>
                            <SelectItem value="healthcare">Healthcare</SelectItem>
                            <SelectItem value="education">Education</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Company Size</Label>
                        <Select value={formData.size || ''} onValueChange={(v)=>handleInputChange('size', v)}>
                          <SelectTrigger className="input-modern"><SelectValue placeholder="Select size"/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="STARTUP">Startup (1-10)</SelectItem>
                            <SelectItem value="SMALL">Small (11-50)</SelectItem>
                            <SelectItem value="MEDIUM">Medium (51-200)</SelectItem>
                            <SelectItem value="LARGE">Large (201-500)</SelectItem>
                            <SelectItem value="ENTERPRISE">Enterprise (500+)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Website</Label>
                        <Input value={formData.website || ''} onChange={(e)=>handleInputChange('website', e.target.value)} className="input-modern" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  )
}
