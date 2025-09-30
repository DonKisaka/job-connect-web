'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { ImageUpload } from "@/components/ui/image-upload"
import { SkeletonList } from "@/components/ui/skeleton"
import { Plus, CheckCircle, AlertCircle, Sparkles } from "lucide-react"

export default function JobSeekerProfile() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  type Experience = {
    id: string;
    company: string;
    role: string;
    from: string;
    to: string;
    description: string;
  };

  type Education = {
    id: string;
    school: string;
    degree: string;
    year: string;
  };

  type FormData = {
    avatar: string;
    fullName: string;
    headline: string;
    about: string;
    location: string;
    website: string;
    email: string;
    phone: string;
    skills: string[];
    experience: Experience[];
    education: Education[];
  };

  const [formData, setFormData] = useState<FormData>({
    avatar: "",
    fullName: "Jane Doe",
    headline: "Senior Frontend Developer",
    about: "I build delightful user experiences with React and TypeScript.",
    location: "San Francisco, CA",
    website: "",
    email: "jane.doe@example.com",
    phone: "",
    skills: ["React", "TypeScript", "CSS"],
    experience: [
      { id: 'e1', company: 'TechCorp', role: 'Frontend Developer', from: '2019', to: '2022', description: 'Built UI components and improved performance.' }
    ],
    education: [
      { id: 'ed1', school: 'State University', degree: 'BSc Computer Science', year: '2018' }
    ]
  })

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }
  }, [session, status, router])

  const handleInputChange = (
    field: keyof FormData,
    value: FormData[keyof FormData]
  ) => setFormData(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setIsLoading(true)
    await new Promise(r => setTimeout(r, 800))
    setIsLoading(false)
    alert('Profile saved')
  }

  const profileCompletion = () => {
    let completed = 0
    const total = 8
    if (formData.avatar) completed++
    if (formData.fullName) completed++
    if (formData.headline) completed++
    if (formData.about) completed++
    if (formData.location) completed++
    if (formData.skills && formData.skills.length>0) completed++
    if (formData.experience && formData.experience.length>0) completed++
    if (formData.education && formData.education.length>0) completed++
    return Math.round((completed/total)*100)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <DashboardNav userType="job_seeker" />
        <main className="container mx-auto px-4 py-8"><SkeletonList count={4} /></main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <DashboardNav userType="job_seeker" />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
            <p className="text-muted-foreground">Manage your public profile and resume</p>
          </div>
          <div>
            <Button onClick={handleSave} disabled={isLoading} className="btn-gradient">{isLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"/> : <CheckCircle className="w-4 h-4 mr-2"/>}Save</Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Card className="modern-card sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary"/> Profile Strength</CardTitle>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{profileCompletion()}%</div>
                  <div className="space-y-2 mt-4 text-left">
                    <div className="flex items-center gap-2">{formData.avatar ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}<span>Profile Photo</span></div>
                    <div className="flex items-center gap-2">{formData.headline ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}<span>Headline</span></div>
                    <div className="flex items-center gap-2">{formData.skills && formData.skills.length>0 ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}<span>Skills</span></div>
                    <div className="flex items-center gap-2">{formData.experience && formData.experience.length>0 ? <CheckCircle className="text-green-500"/> : <AlertCircle className="text-yellow-500"/>}<span>Experience</span></div>
                  </div>
                </CardContent>
              </CardHeader>
            </Card>
          </aside>

          <section className="lg:col-span-3 space-y-6">
            <Card className="modern-card">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <Label className="text-sm mb-2 block">Profile Photo</Label>
                    <ImageUpload value={formData.avatar} onChange={(v)=>handleInputChange('avatar', v)} onRemove={()=>handleInputChange('avatar','')} type="profile" size="lg" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Full Name</Label>
                        <Input value={formData.fullName} onChange={(e)=>handleInputChange('fullName', e.target.value)} className="input-modern" />
                      </div>
                      <div>
                        <Label>Headline</Label>
                        <Input value={formData.headline} onChange={(e)=>handleInputChange('headline', e.target.value)} className="input-modern" />
                      </div>
                    </div>

                    <div>
                      <Label>About</Label>
                      <Textarea value={formData.about} onChange={(e)=>handleInputChange('about', e.target.value)} className="input-modern min-h-[100px]" />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Location</Label>
                        <Input value={formData.location} onChange={(e)=>handleInputChange('location', e.target.value)} className="input-modern" />
                      </div>
                      <div>
                        <Label>Website</Label>
                        <Input value={formData.website} onChange={(e)=>handleInputChange('website', e.target.value)} className="input-modern" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div><Label>Email</Label><Input value={formData.email} onChange={(e)=>handleInputChange('email', e.target.value)} className="input-modern" /></div>
                      <div><Label>Phone</Label><Input value={formData.phone} onChange={(e)=>handleInputChange('phone', e.target.value)} className="input-modern" /></div>
                      <div>
                        <Label>Skills (comma separated)</Label>
                        <Input value={formData.skills.join(', ')} onChange={(e)=>handleInputChange('skills', e.target.value.split(',').map((s:string)=>s.trim()).filter(Boolean))} className="input-modern" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">Work Experience<Button size="sm" variant="outline" onClick={()=>{ setFormData((prev: FormData)=> ({ ...prev, experience: [...prev.experience, { id: Date.now().toString(), company: '', role: '', from: '', to: '', description: '' }] })) }}><Plus className="w-4 h-4 mr-2"/>Add</Button></CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.experience.map((exp: Experience, idx: number) => (
                  <div key={exp.id} className="p-4 border rounded">
                    <div className="grid md:grid-cols-3 gap-3 mb-3">
                      <Input placeholder="Company" value={exp.company} onChange={(e) => { const copy = [...formData.experience]; copy[idx].company = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} />
                      <Input placeholder="Role" value={exp.role} onChange={(e) => { const copy = [...formData.experience]; copy[idx].role = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} />
                      <Input placeholder="From - To" value={`${exp.from} - ${exp.to}`} onChange={() => {}} />
                    </div>
                    <Textarea placeholder="Description" value={exp.description} onChange={(e) => { const copy = [...formData.experience]; copy[idx].description = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} className="min-h-[80px]" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="modern-card">
              <CardHeader><CardTitle>Education</CardTitle></CardHeader>
              <CardContent>
                {formData.education.map((ed: Education, idx: number) => (
                  <div key={ed.id} className="p-4 border rounded mb-3">
                    <div className="grid md:grid-cols-3 gap-3">
                      <Input placeholder="School" value={ed.school} onChange={(e) => { const copy = [...formData.education]; copy[idx].school = e.target.value; setFormData((p) => ({ ...p, education: copy })) }} />
                      <Input placeholder="Degree" value={ed.degree} onChange={(e) => { const copy = [...formData.education]; copy[idx].degree = e.target.value; setFormData((p) => ({ ...p, education: copy })) }} />
                      <Input placeholder="Year" value={ed.year} onChange={(e) => { const copy = [...formData.education]; copy[idx].year = e.target.value; setFormData((p) => ({ ...p, education: copy })) }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

          </section>
        </div>
      </div>
    </div>
  )
}
