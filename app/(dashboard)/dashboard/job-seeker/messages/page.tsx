'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { SkeletonList } from "@/components/ui/skeleton"
import { MessageSquare, Send, Search, Clock, MoreVertical, Calendar } from "lucide-react"

export default function JobSeekerMessages() {
  const { data: session, status } = useSession()
  const router = useRouter()
  type Message = {
    id: number
    sender: 'company' | 'jobseeker'
    content: string
    timestamp: string
  }

  type Conversation = {
    id: number
    company: string
    companyAvatar: string | null
    title: string
    lastMessage: string
    timestamp: string
    unread: boolean
    messages: Message[]
  }

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }
  }, [session, status, router])

  const conversations: Conversation[] = [
    { id: 1, company: 'TechCorp Inc.', companyAvatar: null, title: 'Senior Frontend Role', lastMessage: 'We would like to invite you for an interview.', timestamp: '2 hours ago', unread: true, messages: [ { id:1, sender:'company' as const, content:'Hi, we liked your profile', timestamp:'Yesterday' }, { id:2, sender:'jobseeker' as const, content:'Thanks! Happy to chat', timestamp:'Yesterday' } ] },
    { id: 2, company: 'StartupXYZ', companyAvatar: null, title: 'Full Stack Developer', lastMessage: 'Can you share your portfolio?', timestamp: '1 day ago', unread: false, messages: [ { id:1, sender:'company' as const, content:'Can you share your portfolio?', timestamp:'2 days ago' } ] }
  ]

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return
    const newMsg: Message = { id: Date.now(), sender: 'jobseeker', content: newMessage, timestamp: 'Just now' }
    setSelectedConversation({ ...selectedConversation, messages: [...selectedConversation.messages, newMsg] })
    setNewMessage("")
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="job_seeker" />
        <main className="container mx-auto px-4 py-8"><SkeletonList count={3} /></main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="job_seeker" />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Messages</h1>
          <p className="text-muted-foreground">Connect with companies and manage your conversations</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          <div className="lg:col-span-1">
            <Card className="h-full modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">Conversations<Badge variant="secondary">{conversations.filter(c=>c.unread).length}</Badge></CardTitle>
                <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input placeholder="Search conversations..." value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)} className="pl-10 input-modern"/></div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1">
                  {conversations.map(convo => (
                    <div key={convo.id} onClick={()=>setSelectedConversation(convo)} className={`p-4 cursor-pointer border-b transition-colors ${selectedConversation?.id===convo.id ? 'bg-primary/10 border-l-4 border-l-primary/40' : 'hover:bg-accent/40'}`}>
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-10 w-10"><AvatarImage src={convo.companyAvatar||''} /><AvatarFallback>{convo.company.split(' ').map((n:string)=>n[0]).join('')}</AvatarFallback></Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1"><h3 className="font-medium text-primary dark:text-white truncate">{convo.company}</h3>{convo.unread && <div className="w-2 h-2 bg-blue-600 rounded-full"/>}</div>
                          <p className="text-xs text-slate-500 mb-1">{convo.title}</p>
                          <p className="text-sm text-slate-600 truncate mb-1">{convo.lastMessage}</p>
                          <div className="flex items-center text-xs text-slate-500"><Clock className="w-3 h-3 mr-1"/>{convo.timestamp}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="h-full flex flex-col modern-card">
              {selectedConversation ? (
                <>
                  <CardHeader className="border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3"><Avatar className="h-10 w-10"><AvatarImage src={selectedConversation.companyAvatar||''} /><AvatarFallback>{selectedConversation.company.split(' ').map((n:string)=>n[0]).join('')}</AvatarFallback></Avatar><div><h3 className="font-semibold text-primary dark:text-white">{selectedConversation.company}</h3><p className="text-sm text-slate-600">{selectedConversation.title}</p></div></div>
                      <div className="flex items-center space-x-2"><Button variant="outline" size="sm"><Calendar className="w-4 h-4 mr-2"/>Schedule Interview</Button><Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4"/></Button></div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 overflow-y-auto p-4">
                    <div className="space-y-4">
                      {selectedConversation.messages.map((m: Message) => (
                        <div key={m.id} className={`flex ${m.sender==='jobseeker' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${m.sender==='jobseeker' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-primary dark:text-white'}`}><p className="text-sm">{m.content}</p><p className={`text-xs mt-1 ${m.sender==='jobseeker' ? 'text-blue-100' : 'text-slate-500'}`}>{m.timestamp}</p></div></div>
                      ))}
                    </div>
                  </CardContent>

                  <div className="border-t p-4">
                    <div className="flex space-x-2">
                      <Input placeholder="Type your message..." value={newMessage} onChange={(e)=>setNewMessage(e.target.value)} onKeyPress={(e)=>e.key==='Enter' && handleSendMessage()} className="flex-1 input-modern" />
                      <Button onClick={handleSendMessage} disabled={!newMessage.trim()}><Send className="w-4 h-4"/></Button>
                    </div>
                  </div>
                </>
              ) : (
                <CardContent className="flex-1 flex items-center justify-center"><div className="text-center"><MessageSquare className="w-12 h-12 text-slate-400 mx-auto mb-4"/><h3 className="text-lg font-medium text-primary dark:text-white mb-2">Select a conversation</h3><p className="text-slate-600">Choose a conversation from the list to start messaging</p></div></CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
