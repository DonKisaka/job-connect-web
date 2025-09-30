'use client'

import type { Experience, Education } from "@prisma/client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { ImageUpload } from "@/components/ui/image-upload"
import { SkeletonList } from "@/components/ui/skeleton"
import { Plus, CheckCircle, AlertCircle, Sparkles, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "framer-motion"

interface Skill {
  name: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
}

export default function JobSeekerProfile() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [newSkill, setNewSkill] = useState("")
  const [newSkillLevel, setNewSkillLevel] = useState<Skill['level']>("INTERMEDIATE")
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)
  const [tempSkillLevel, setTempSkillLevel] = useState<Skill['level'] | undefined>()

  type FormData = {
    avatar: string | null
    fullName: string | null
    headline: string | null
    about: string | null
    location: string | null
    website: string | null
    email: string | null
    phone: string | null
    skills: Skill[]
    availability: string | null
    salaryMin: number | null
    salaryMax: number | null
    resumeUrl: string | null
    experienceLevel: string | null
    noticePeriod: string | null
    remotePreference: string | null
    experience: Experience[]
    education: Education[]
  };

  const [formData, setFormData] = useState<FormData>({
    avatar: null,
    fullName: "",
    headline: "",
    about: "",
    location: "",
    website: null,
    email: "",
    phone: "",
    skills: [],
    availability: null,
    salaryMin: null,
    salaryMax: null,
    resumeUrl: null,
    experienceLevel: null,
    noticePeriod: null,
    remotePreference: null,
    experience: [],
    education: []
  })

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }
    fetchProfile()
  }, [session, status, router])

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/profile/job-seeker');
      if (response.ok) {
        const data = await response.json();
        setFormData(data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const handleInputChange = (
    field: keyof Omit<FormData, 'experience' | 'education' | 'skills'>,
    value: string | string[] | null
  ) => setFormData(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/profile/job-seeker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        alert('Profile saved successfully!');
        fetchProfile(); // Re-fetch to get latest data with proper IDs
      } else {
        const errorData = await response.json();
        console.error("Failed to save profile:", errorData);
        alert('Failed to save profile.');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  }

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.find(s => s.name.toLowerCase() === newSkill.trim().toLowerCase())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, { name: newSkill.trim(), level: newSkillLevel }]
      }))
      setNewSkill("")
    }
  }

  const removeSkill = (skillToRemove: Skill) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(skill => skill !== skillToRemove) }))
  }

  const handleSkillLevelChange = (skillName: string, newLevel: Skill['level']) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.map(skill => skill.name === skillName ? { ...skill, level: newLevel } : skill)
    }));
    setEditingSkill(null);
  };

  useEffect(() => {
    // When a skill is selected for editing, set its current level in the dialog
    if (editingSkill) setTempSkillLevel(editingSkill.level);
  }, [editingSkill]);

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

  if (status === 'loading' || isLoading) {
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
            <Button onClick={handleSave} disabled={isSaving || isLoading} className="btn-gradient">{isSaving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"/> : <CheckCircle className="w-4 h-4 mr-2"/>}Save</Button>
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
                    <ImageUpload value={formData.avatar ?? undefined} onChange={(v)=>handleInputChange('avatar', v)} onRemove={()=>handleInputChange('avatar','')} type="profile" size="lg" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input id="fullName" value={formData.fullName || ''} onChange={(e)=>handleInputChange('fullName', e.target.value)} className="input-modern" />
                      </div>
                      <div>
                        <Label htmlFor="headline">Headline</Label>
                        <Input id="headline" value={formData.headline || ''} onChange={(e)=>handleInputChange('headline', e.target.value)} className="input-modern" placeholder="e.g., Senior Frontend Developer" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="about">About</Label>
                      <Textarea id="about" value={formData.about || ''} onChange={(e)=>handleInputChange('about', e.target.value)} className="input-modern min-h-[100px]" placeholder="Tell us about yourself..."/>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="location">Location</Label>
                        <Input id="location" value={formData.location || ''} onChange={(e)=>handleInputChange('location', e.target.value)} className="input-modern" placeholder="e.g., San Francisco, CA"/>
                      </div>
                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input id="website" value={formData.website || ''} onChange={(e)=>handleInputChange('website', e.target.value)} className="input-modern" placeholder="https://your-portfolio.com"/>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div><Label htmlFor="email">Email</Label><Input id="email" value={formData.email || ''} disabled className="input-modern bg-muted/50" /></div>
                      <div><Label htmlFor="phone">Phone</Label><Input id="phone" value={formData.phone || ''} onChange={(e)=>handleInputChange('phone', e.target.value)} className="input-modern" /></div>
                      <div className="md:col-span-3">
                        <Label htmlFor="skills">Skills</Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            id="skills"
                            placeholder="Add a skill (e.g. React, Python)"
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                            className="input-modern flex-1"
                          />
                          <Select value={newSkillLevel} onValueChange={(v: Skill['level']) => setNewSkillLevel(v)}>
                            <SelectTrigger className="input-modern w-[150px]">
                              <SelectValue placeholder="Level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="BEGINNER">Beginner</SelectItem>
                              <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                              <SelectItem value="ADVANCED">Advanced</SelectItem>
                              <SelectItem value="EXPERT">Expert</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button onClick={addSkill} size="sm" className="btn-gradient">
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <AnimatePresence>
                          {formData.skills && formData.skills.length > 0 && (
                            <motion.div className="flex flex-wrap gap-2 mt-3" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                              {formData.skills.map((skill, index) => (
                                <motion.div key={skill.name} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ delay: index * 0.05 }}>
                                  <Badge
                                    variant="secondary"
                                    className="px-3 py-1.5 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors items-center"
                                    onClick={() => setEditingSkill(skill)}
                                  >
                                    <span>{skill.name}</span>
                                    <span className="text-xs opacity-60 ml-1.5 capitalize">({skill.level.toLowerCase()})</span>
                                    <button onClick={(e) => { e.stopPropagation(); removeSkill(skill); }} className="ml-2 hover:text-red-500 transition-colors">
                                      <X className="w-3 h-3" />
                                    </button>
                                  </Badge>
                                </motion.div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="availability">Availability</Label>
                        <Select value={formData.availability || ''} onValueChange={(v) => handleInputChange('availability', v)}>
                          <SelectTrigger className="input-modern"><SelectValue placeholder="Select availability" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="OPEN">Open to opportunities</SelectItem>
                            <SelectItem value="ACTIVELY_SEARCHING">Actively searching</SelectItem>
                            <SelectItem value="NOT_LOOKING">Not looking</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="salaryMin">Minimum Salary (USD)</Label>
                        <Input id="salaryMin" type="number" value={formData.salaryMin || ''} onChange={(e)=>handleInputChange('salaryMin', e.target.value)} className="input-modern" placeholder="e.g., 80000"/>
                      </div>
                      <div>
                        <Label htmlFor="salaryMax">Maximum Salary (USD)</Label>
                        <Input id="salaryMax" type="number" value={formData.salaryMax || ''} onChange={(e)=>handleInputChange('salaryMax', e.target.value)} className="input-modern" placeholder="e.g., 120000"/>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="experienceLevel">Experience Level</Label>
                        <Select value={formData.experienceLevel || ''} onValueChange={(v) => handleInputChange('experienceLevel', v)}>
                          <SelectTrigger className="input-modern"><SelectValue placeholder="Select experience level" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ENTRY">Entry Level</SelectItem>
                            <SelectItem value="JUNIOR">Junior</SelectItem>
                            <SelectItem value="MID">Mid-Level</SelectItem>
                            <SelectItem value="SENIOR">Senior</SelectItem>
                            <SelectItem value="LEAD">Lead</SelectItem>
                            <SelectItem value="EXECUTIVE">Executive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="remotePreference">Remote Preference</Label>
                        <Select value={formData.remotePreference || ''} onValueChange={(v) => handleInputChange('remotePreference', v)}>
                          <SelectTrigger className="input-modern"><SelectValue placeholder="Select remote preference" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ONSITE">On-site</SelectItem>
                            <SelectItem value="HYBRID">Hybrid</SelectItem>
                            <SelectItem value="REMOTE">Remote</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                       <div>
                        <Label htmlFor="noticePeriod">Notice Period</Label>
                        <Input id="noticePeriod" value={formData.noticePeriod || ''} onChange={(e)=>handleInputChange('noticePeriod', e.target.value)} className="input-modern" placeholder="e.g., 1 month, 2 weeks"/>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="resumeUrl">Resume URL</Label>
                      <Input id="resumeUrl" value={formData.resumeUrl || ''} onChange={(e)=>handleInputChange('resumeUrl', e.target.value)} className="input-modern" placeholder="Link to your online resume (e.g., Google Doc, PDF)"/>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">Work Experience<Button size="sm" variant="outline" onClick={()=>{ setFormData((prev: FormData)=> ({ ...prev, experience: [{ id: `new_${Date.now()}`, company: '', role: '', from: '', to: '', description: '' }, ...prev.experience] as any })) }}><Plus className="w-4 h-4 mr-2"/>Add</Button></CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.experience.map((exp: Experience, idx: number) => (
                  <div key={exp.id} className="p-4 border rounded">
                    <div className="grid md:grid-cols-3 gap-3 mb-3">
                      <Input placeholder="Company" value={exp.company} onChange={(e) => { const copy = [...formData.experience]; copy[idx].company = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} />
                      <Input placeholder="Role" value={(exp as any).role} onChange={(e) => { const copy = [...formData.experience] as any[]; copy[idx].role = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} />
                      <div className="flex items-center gap-2"><Input placeholder="From" value={(exp as any).from} onChange={(e) => { const copy = [...formData.experience] as any[]; copy[idx].from = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} /><Input placeholder="To" value={(exp as any).to} onChange={(e) => { const copy = [...formData.experience] as any[]; copy[idx].to = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} /></div>
                    </div>
                    <Textarea placeholder="Description" value={exp.description || ''} onChange={(e) => { const copy = [...formData.experience]; copy[idx].description = e.target.value; setFormData((p) => ({ ...p, experience: copy })) }} className="min-h-[80px]" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="modern-card">
              <CardHeader><CardTitle className="flex items-center justify-between">Education<Button size="sm" variant="outline" onClick={()=>{ setFormData((prev: FormData)=> ({ ...prev, education: [{ id: `new_${Date.now()}`, school: '', degree: '', year: '' }, ...prev.education] as any })) }}><Plus className="w-4 h-4 mr-2"/>Add</Button></CardTitle></CardHeader>
              <CardContent>
                {formData.education.map((ed: Education, idx: number) => (
                  <div key={ed.id} className="p-4 border rounded mb-3">
                    <div className="grid md:grid-cols-3 gap-3">
                      <Input placeholder="School / Institution" value={(ed as any).school} onChange={(e) => { const copy = [...formData.education] as any[]; copy[idx].school = e.target.value; setFormData((p) => ({ ...p, education: copy })) }} />
                      <Input placeholder="Degree" value={ed.degree} onChange={(e) => { const copy = [...formData.education]; copy[idx].degree = e.target.value; setFormData((p) => ({ ...p, education: copy })) }} />
                      <Input placeholder="Year of Completion" value={(ed as any).year} onChange={(e) => { const copy = [...formData.education] as any[]; copy[idx].year = e.target.value; setFormData((p) => ({ ...p, education: copy })) }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

          </section>
        </div>
      </div>

      <Dialog open={!!editingSkill} onOpenChange={(isOpen) => !isOpen && setEditingSkill(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Skill Level</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="mb-4">Set your proficiency for <span className="font-semibold text-primary">{editingSkill?.name}</span>.</p>
            <Select value={tempSkillLevel} onValueChange={(v: Skill['level']) => setTempSkillLevel(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BEGINNER">Beginner</SelectItem>
                <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                <SelectItem value="ADVANCED">Advanced</SelectItem>
                <SelectItem value="EXPERT">Expert</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button onClick={() => handleSkillLevelChange(editingSkill!.name, tempSkillLevel!)}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
