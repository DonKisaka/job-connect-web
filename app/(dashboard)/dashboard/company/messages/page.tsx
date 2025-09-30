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
import {
  MessageSquare,
  Send,
  Search,
  Clock,
  MoreVertical,
  Calendar
} from "lucide-react"

export default function CompanyMessages() {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Define types for better type safety
  type Message = {
    id: number
    sender: "company" | "candidate"
    content: string
    timestamp: string
  }

  type Conversation = {
    id: number
    candidate: string
    candidateAvatar: string | null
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

    if (!session) {
      router.push("/auth/signin")
      return
    }

    if (session.user.role !== "COMPANY") {
      router.push("/dashboard/job-seeker")
      return
    }
  }, [session, status, router])

  const conversations: Conversation[] = [
    {
      id: 1,
      candidate: "Sarah Johnson",
      candidateAvatar: null,
      title: "Senior Frontend Developer",
      lastMessage: "Thank you for reaching out! I'm very interested in learning more about the position.",
      timestamp: "2 hours ago",
      unread: true,
      messages: [
        { id: 1, sender: "company", content: "Hi Sarah! We reviewed your profile and are impressed with your React experience.", timestamp: "Yesterday 2:30 PM" },
        {
          id: 2,
          sender: "candidate",
          content:
            "Thank you for reaching out! I'm very interested in learning more about the position.",
          timestamp: "Yesterday 3:15 PM"
        },
        { id: 3, sender: "company", content: "Great! Would you be available for a quick call this week to discuss the role?", timestamp: "2 hours ago" }
      ]
    },
    {
      id: 2,
      candidate: "Michael Chen",
      candidateAvatar: null,
      title: "Full Stack Engineer",
      lastMessage: "I saw your job posting and I'm very interested in the opportunity.",
      timestamp: "1 day ago",
      unread: false,
      messages: [
        {
          id: 1,
          sender: "candidate",
          content: "I saw your job posting and I'm very interested in the opportunity.",
          timestamp: "2 days ago 10:00 AM"
        },
        {
          id: 2,
          sender: "company",
          content: "Thanks for your interest Michael! We'd love to learn more about your background.",
          timestamp: "1 day ago"
        }
      ]
    },
    {
      id: 3,
      candidate: "Emily Rodriguez",
      candidateAvatar: null,
      title: "UX/UI Designer",
      lastMessage: "I'd be happy to show you my portfolio and discuss how I can contribute to your team.",
      timestamp: "3 days ago",
      unread: false,
      messages: [
        {
          id: 1,
          sender: "company",
          content: "Hi Emily, we came across your profile and are interested in your design experience.",
          timestamp: "4 days ago"
        },
        {
          id: 2,
          sender: "candidate",
          content: "I'd be happy to show you my portfolio and discuss how I can contribute to your team.",
          timestamp: "3 days ago"
        }
      ]
    }
  ]

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return

    const newMsg: Message = { id: Date.now(), sender: "company", content: newMessage, timestamp: "Just now" }
    setSelectedConversation({ ...selectedConversation, messages: [...selectedConversation.messages, newMsg] })
    setNewMessage("")
  }

  const handleScheduleInterview = () => {
    alert("Interview scheduling feature coming soon!")
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
        <DashboardNav userType="company" />
        <main className="container mx-auto px-4 py-8">
          <SkeletonList count={3} />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <DashboardNav userType="company" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Messages</h1>
          <p className="text-muted-foreground">Connect with candidates and manage your conversations</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          <div className="lg:col-span-1">
            <Card className="h-full modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Conversations
                  <Badge variant="secondary">{conversations.filter(c => c.unread).length}</Badge>
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search conversations..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 input-modern" />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1">
                  {conversations.map((conversation) => (
                    <div key={conversation.id} onClick={() => setSelectedConversation(conversation)} className={`p-4 cursor-pointer border-b transition-colors ${selectedConversation?.id === conversation.id ? 'bg-primary/10 border-l-4 border-l-primary/40' : 'hover:bg-accent/40'}`}>
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-10 w-10"><AvatarImage src={conversation.candidateAvatar || ""} /><AvatarFallback>{conversation.candidate.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback></Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-primary dark:text-white truncate">{conversation.candidate}</h3>
                            {conversation.unread && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                          </div>
                          <p className="text-xs text-slate-500 mb-1">{conversation.title}</p>
                          <p className="text-sm text-slate-600 truncate mb-1">{conversation.lastMessage}</p>
                          <div className="flex items-center text-xs text-slate-500"><Clock className="w-3 h-3 mr-1" />{conversation.timestamp}</div>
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
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10"><AvatarImage src={selectedConversation.candidateAvatar || ""} /><AvatarFallback>{selectedConversation.candidate.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback></Avatar>
                        <div>
                          <h3 className="font-semibold text-primary dark:text-white">{selectedConversation.candidate}</h3>
                          <p className="text-sm text-slate-600">{selectedConversation.title}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" onClick={handleScheduleInterview} className="btn-gradient"><Calendar className="w-4 h-4 mr-2" />Schedule Interview</Button>
                        <Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 overflow-y-auto p-4">
                    <div className="space-y-4">
                      {selectedConversation.messages.map((message: Message) => (
                        <div key={message.id} className={`flex ${message.sender === 'company' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.sender === 'company' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-primary dark:text-white'}`}>
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-1 ${message.sender === 'company' ? 'text-blue-100' : 'text-slate-500'}`}>{message.timestamp}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>

                  <div className="border-t p-4">
                    <div className="flex space-x-2">
                      <Input placeholder="Type your message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} className="flex-1 input-modern" />
                      <Button onClick={handleSendMessage} disabled={!newMessage.trim()}><Send className="w-4 h-4" /></Button>
                    </div>
                  </div>
                </>
              ) : (
                <CardContent className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-primary dark:text-white mb-2">Select a conversation</h3>
                    <p className="text-slate-600">Choose a conversation from the list to start messaging</p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
