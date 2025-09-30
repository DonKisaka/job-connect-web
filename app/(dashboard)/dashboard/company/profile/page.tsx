"use client"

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

interface CompanyBenefit {
  id: string
  title: string
  description: string
}

export default function CompanyProfile() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [benefits, setBenefits] = useState<CompanyBenefit[]>([
    { id: "1", title: "Health Insurance", description: "Comprehensive medical, dental, and vision coverage" },
    { id: "2", title: "Remote Work", description: "Flexible work-from-home options" }
  ])
  const [editingBenefit, setEditingBenefit] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    logo: "",
    companyName: "TechCorp Inc.",
    tagline: "Building the future of technology",
    description: "We are a leading technology company focused on creating innovative solutions that transform industries and improve lives.",
    industry: "technology",
    companySize: "51-200",
    foundedYear: "2015",
    headquarters: "San Francisco, CA",
    website: "https://techcorp.com",
    email: "contact@techcorp.com",
    phone: "+1 (555) 123-4567",
    linkedin: "https://linkedin.com/company/techcorp",
    twitter: "https://twitter.com/techcorp",
    culture: "We believe in innovation, collaboration, and work-life balance.",
    mission: "To empower businesses with cutting-edge technology solutions.",
    values: "Innovation, Integrity, Collaboration, Excellence",
    isHiring: true,
    profileVisible: true,
    allowApplications: true
  })

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push("/auth/signin"); return }
    if (session.user.role !== "COMPANY") { router.push("/dashboard/job-seeker"); return }
  }, [session, status, router])

  const handleInputChange = (field: string, value: unknown) => setFormData(prev => ({ ...prev, [field]: value }))

  const addBenefit = () => {
    const b: CompanyBenefit = { id: Date.now().toString(), title: "", description: "" }
    setBenefits(prev => [...prev, b])
    setEditingBenefit(b.id)
  }
  const updateBenefit = (id: string, field: string, value: string) => setBenefits(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b))
  const removeBenefit = (id: string) => setBenefits(prev => prev.filter(b => b.id !== id))

  const calculateProfileCompletion = () => {
    let completed = 0
    const total = 12
    if (formData.logo) completed++
    if (formData.companyName) completed++
    if (formData.tagline) completed++
    if (formData.description) completed++
    if (formData.industry) completed++
    if (formData.companySize) completed++
    if (formData.foundedYear) completed++
    if (formData.headquarters) completed++
    if (formData.website) completed++
    if (formData.culture) completed++
    if (formData.mission) completed++
    if (benefits.length > 0) completed++
    return Math.round((completed / total) * 100)
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      await new Promise(r => setTimeout(r, 800))
      alert('Company profile saved')
    } catch (e) { console.error(e); alert('Error saving') }
    setIsLoading(false)
  }

  const profileCompletion = calculateProfileCompletion()

  if (status === "loading") {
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
              <Switch id="profile-visible" checked={formData.profileVisible} onCheckedChange={(v) => handleInputChange('profileVisible', v)} />
              <Label htmlFor="profile-visible" className="text-sm flex items-center gap-2">{formData.profileVisible ? <><Eye className="w-4 h-4"/><span>Public</span></> : <><EyeOff className="w-4 h-4"/><span>Private</span></>}</Label>
            </div>
            <Button onClick={handleSave} disabled={isLoading} className="btn-gradient">
              {isLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2"/>}
              Save Profile
            </Button>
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
                  <div className="flex items-center gap-2"><span>{formData.logo ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}</span><span>Company Logo</span></div>
                  <div className="flex items-center gap-2"><span>{formData.description ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}</span><span>Company Description</span></div>
                  <div className="flex items-center gap-2"><span>{formData.culture ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}</span><span>Company Culture</span></div>
                  <div className="flex items-center gap-2"><span>{benefits.length>0 ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}</span><span>Benefits ({benefits.length})</span></div>
                </div>
                <div className="pt-4 border-t flex flex-col gap-2">
                  <div className="flex items-center justify-between"><span>Currently Hiring</span><Switch checked={formData.isHiring} onCheckedChange={(v)=>handleInputChange('isHiring', v)} /></div>
                  <div className="flex items-center justify-between"><span>Accept Applications</span><Switch checked={formData.allowApplications} onCheckedChange={(v)=>handleInputChange('allowApplications', v)} /></div>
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
                    <ImageUpload value={formData.logo} onChange={(v)=>handleInputChange('logo', v)} onRemove={()=>handleInputChange('logo','')} type="company" size="lg" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="companyName">Company Name</Label>
                        <Input id="companyName" value={formData.companyName} onChange={(e)=>handleInputChange('companyName', e.target.value)} className="input-modern" />
                      </div>
                      <div>
                        <Label htmlFor="tagline">Tagline</Label>
                        <Input id="tagline" value={formData.tagline} onChange={(e)=>handleInputChange('tagline', e.target.value)} className="input-modern" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Company Description</Label>
                      <Textarea id="description" value={formData.description} onChange={(e)=>handleInputChange('description', e.target.value)} className="input-modern min-h-[100px]" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label>Industry</Label>
                        <Select value={formData.industry} onValueChange={(v)=>handleInputChange('industry', v)}>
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
                        <Select value={formData.companySize} onValueChange={(v)=>handleInputChange('companySize', v)}>
                          <SelectTrigger className="input-modern"><SelectValue placeholder="Select size"/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1-10">1-10</SelectItem>
                            <SelectItem value="11-50">11-50</SelectItem>
                            <SelectItem value="51-200">51-200</SelectItem>
                            <SelectItem value="201-500">201-500</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Founded Year</Label>
                        <Input value={formData.foundedYear} onChange={(e)=>handleInputChange('foundedYear', e.target.value)} className="input-modern" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Headquarters</Label>
                        <Input value={formData.headquarters} onChange={(e)=>handleInputChange('headquarters', e.target.value)} className="input-modern" />
                      </div>
                      <div>
                        <Label>Website</Label>
                        <Input value={formData.website} onChange={(e)=>handleInputChange('website', e.target.value)} className="input-modern" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><Award className="w-5 h-5 text-primary"/> Benefits & Perks</div>
                  <Button size="sm" variant="outline" onClick={addBenefit}><Plus className="w-4 h-4 mr-2"/>Add Benefit</Button>
                </CardTitle>
                <CardDescription>Highlight perks and benefits for candidates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {benefits.map((b) => (
                  <Card key={b.id} className="glass">
                    <CardContent className="p-4">
                      {editingBenefit === b.id ? (
                        <div className="space-y-2">
                          <Input placeholder="Benefit title" value={b.title} onChange={(e)=>updateBenefit(b.id, 'title', e.target.value)} className="input-modern" />
                          <Textarea placeholder="Description" value={b.description} onChange={(e)=>updateBenefit(b.id, 'description', e.target.value)} className="input-modern min-h-[80px]" />
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={()=>setEditingBenefit(null)}>Cancel</Button>
                            <Button size="sm" onClick={()=>setEditingBenefit(null)} className="btn-gradient">Save</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold">{b.title || 'Benefit title'}</h4>
                            {b.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{b.description}</p>}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={()=>setEditingBenefit(b.id)}>Edit</Button>
                            <Button variant="ghost" size="sm" onClick={()=>removeBenefit(b.id)} className="text-red-500">Remove</Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}

                {benefits.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Award className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No benefits added yet. Click &quot;Add Benefit&quot; to get started.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary"/> Culture & Values</CardTitle>
                <CardDescription>Share what makes your company a great place to work</CardDescription>
              </CardHeader>
              <CardContent>
                <Label>Company Culture</Label>
                <Textarea value={formData.culture} onChange={(e)=>handleInputChange('culture', e.target.value)} className="input-modern min-h-[100px]" />

                <Label>Mission</Label>
                <Textarea value={formData.mission} onChange={(e)=>handleInputChange('mission', e.target.value)} className="input-modern min-h-[80px]" />

                <Label>Core Values</Label>
                <Input value={formData.values} onChange={(e)=>handleInputChange('values', e.target.value)} className="input-modern" />
              </CardContent>
            </Card>

          </section>
        </div>
      </div>
    </div>
  )
}
