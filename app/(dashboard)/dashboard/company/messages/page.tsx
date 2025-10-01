'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { Skeleton, SkeletonList } from "@/components/ui/skeleton"
import { toast } from "sonner"
import {
  MessageSquare,
  Send,
  Search,
  Clock,
  MoreVertical,
  Calendar
} from "lucide-react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useConversation } from "@/context/ConversationContext"

interface CompanyMessagesProps {
  showNav?: boolean;
}

export default function CompanyMessages({ showNav = true }: CompanyMessagesProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Define types for better type safety
  type Message = {
    id: string
    senderId: string
    receiverId: string
    content: string
    createdAt: string
    read: boolean
    sender: { name: string | null; image: string | null; id: string }
    receiver: { name: string | null; image: string | null; id: string }
  }

  type Conversation = {
    id: string // This will be the other user's ID
    name: string | null
    avatar: string | null
    role: string
    lastMessage: string
    timestamp: Date | undefined
    unreadCount: number
  }
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [isConversationsLoading, setIsConversationsLoading] = useState(true)
  const [isMessagesLoading, setIsMessagesLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const newConversationHandled = useRef(false);

  const { newConversationInfo, setNewConversationInfo } = useConversation();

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

    fetchConversations()
  }, [session, status, router])

  // Separate effect to handle the initial conversation from context
  // This is now handled inside fetchConversations to prevent loops.

  const fetchConversations = async () => {
    setIsConversationsLoading(true);
    try {
      const response = await fetch('/api/messages');
      if (response.ok) {
        const data: Conversation[] = await response.json();
        setConversations(data);

        if (newConversationInfo && !newConversationHandled.current) {
          newConversationHandled.current = true; // Mark as handled immediately
          const existing = data.find(c => c.id === newConversationInfo.candidateId);
          if (existing) {
            setSelectedConversation(existing);
            fetchMessages(existing.id);
          } else {
            // This creates a "virtual" conversation that is not in the `data` array yet
            handleNewConversation(newConversationInfo.candidateId, newConversationInfo.name, newConversationInfo.avatar);
          }
        } else if (data.length > 0) {
          // If no new conversation, or it's already handled, select the first one
          setSelectedConversation(data[0]);
          fetchMessages(data[0].id);
        }
      } else {
        toast.error("Failed to fetch conversations.");
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
      toast.error("An error occurred while fetching conversations.");
    } finally {
      setIsConversationsLoading(false);
    }
  };

  const handleNewConversation = (candidateId: string, name: string | null, avatar: string | null) => {
    const virtualConvo: Conversation = {
      id: candidateId,
      name: name,
      avatar: avatar,
      role: 'JOB_SEEKER',
      lastMessage: 'Start the conversation...',
      timestamp: new Date(),
      unreadCount: 0,
    };
    // Add the new virtual conversation to the list and select it
    setConversations(prev => [virtualConvo, ...prev.filter(c => c.id !== candidateId)]);
    setSelectedConversation(virtualConvo);
    setMessages([]); // It's a new conversation, so there are no messages yet.
    setNewConversationInfo(null); // Clear the info from context
  };

  const fetchMessages = async (conversationId: string) => {
    setIsMessagesLoading(true);
    try {
      const response = await fetch(`/api/messages/${conversationId}`);
      if (response.ok) {
        const data: Message[] = await response.json();
        setMessages(data.reverse()); // Reverse to show oldest first
        // Mark messages as read
        const markAsReadResponse = await fetch(`/api/messages/${conversationId}`, { method: 'PUT' });
        if (markAsReadResponse.ok) {
          // Instead of re-fetching all conversations, just update the local state
          setConversations(prev => prev.map(c => 
            c.id === conversationId ? { ...c, unreadCount: 0 } : c
          ));
        }
      } else {
        toast.error("Failed to fetch messages.");
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("An error occurred while fetching messages.");
    } finally {
      setIsMessagesLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return

    const receiverId = selectedConversation.id;
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId, content: newMessage }),
      });

      if (response.ok) {
        setNewMessage("");
        // If this was the first message of a virtual conversation, the conversation now exists on the backend.
        // We should refetch conversations to get the real one, and then fetch its messages.
        const isVirtualConversation = !conversations.find(c => c.id === selectedConversation.id && c.lastMessage !== 'Start the conversation...');
        if (isVirtualConversation) {
          await fetchConversations(); // This will now include the new conversation
          // The fetchConversations function will automatically select the first (newest) conversation.
        } else {
          // For existing conversations, we can do an optimistic update.
          const newMessageData = await response.json();
          setMessages(prev => [...prev, newMessageData]);
          setConversations(prev => prev.map(c => c.id === receiverId ? { ...c, lastMessage: newMessage, timestamp: new Date() } : c).sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)));
        }
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to send message.");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("An error occurred while sending the message.");
    }
  }

  useEffect(() => {
    // Scroll to the bottom of the messages container when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  const handleScheduleInterview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsScheduling(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    if (!selectedConversation) return;

    // We need an application to link the interview to.
    // This is a simplification. In a real app, you'd let the user select which job application this is for.
    // For now, let's find the first application from this job seeker.
    const applicationsResponse = await fetch(`/api/applications?jobSeekerId=${selectedConversation.id}`);
    if (!applicationsResponse.ok) {
      toast.error("Could not verify candidate's application status.");
      setIsScheduling(false);
      return;
    }

    const applications = await applicationsResponse.json();
    if (!applications || applications.length === 0) {
      toast.error("No application found for this candidate. Cannot schedule interview.");
      setIsScheduling(false);
      return;
    }
    const applicationId = applications[0].id;

    try {
      const response = await fetch('/api/interviews/company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, jobSeekerId: applications[0].jobSeekerId, applicationId }),
      });

      if (response.ok) {
        toast.success("Interview scheduled successfully!");
        document.getElementById('close-schedule-dialog')?.click(); // Close the dialog
      } else {
        toast.error("Failed to schedule interview.");
      }
    } finally {
      setIsScheduling(false);
    }
  }

  if (status === "loading" || isConversationsLoading) {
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
      {showNav && <DashboardNav userType="company" />}

      <div className="container mx-auto px-4 py-8 flex flex-col h-[calc(100vh-var(--header-height))]">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Messages</h1>
          <p className="text-muted-foreground">Connect with candidates and manage your conversations</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 flex-1 min-h-0">
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Conversations
                  <Badge variant="secondary" className="h-6 w-6 shrink-0 rounded-full flex items-center justify-center">{conversations.filter(c => c.unreadCount > 0).length}</Badge>
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search conversations..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 input-modern" />
                </div>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto flex-1">
                <div className="space-y-1">
                  {conversations.filter(c => 
                    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
                  ).map((conversation) => (
                    <div 
                      key={conversation.id} 
                      onClick={() => { setSelectedConversation(conversation); fetchMessages(conversation.id); }} 
                      className={`p-4 cursor-pointer border-b transition-colors ${selectedConversation?.id === conversation.id ? 'bg-primary/10 border-l-4 border-l-primary/40' : 'hover:bg-accent/40'}`}
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-10 w-10"><AvatarImage src={conversation.avatar || ""} /><AvatarFallback>{conversation.name?.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback></Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-primary dark:text-white truncate">{conversation.name}</h3>
                          {conversation.unreadCount > 0 && <Badge variant="destructive" className="ml-2">{conversation.unreadCount}</Badge>}
                          </div>
                          <p className="text-sm text-slate-600 truncate mb-1">{conversation.lastMessage}</p>
                          <div className="flex items-center text-xs text-slate-500"><Clock className="w-3 h-3 mr-1" />{conversation.timestamp ? new Date(conversation.timestamp).toLocaleTimeString() : ''}</div>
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
                        <Avatar className="h-10 w-10"><AvatarImage src={selectedConversation.avatar || ""} /><AvatarFallback>{selectedConversation.name?.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback></Avatar>
                        <div>
                          <h3 className="font-semibold text-primary dark:text-white">{selectedConversation.name}</h3>
                          {/* <p className="text-sm text-slate-600">{selectedConversation.title}</p> */}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="btn-gradient"><Calendar className="w-4 h-4 mr-2" />Schedule Interview</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Schedule Interview with {selectedConversation.name}</DialogTitle>
                              <DialogDescription>
                                Fill in the details to schedule a new interview.
                              </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleScheduleInterview} className="space-y-4">
                              <div>
                                <Label htmlFor="title">Interview Title</Label>
                                <Input id="title" name="title" placeholder="e.g., Technical Screening" required />
                              </div>
                              <div>
                                <Label htmlFor="scheduledAt">Date and Time</Label>
                                <Input id="scheduledAt" name="scheduledAt" type="datetime-local" required />
                              </div>
                              <div>
                                <Label htmlFor="duration">Duration (minutes)</Label>
                                <Select name="duration" defaultValue="60">
                                  <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="30">30 minutes</SelectItem>
                                    <SelectItem value="45">45 minutes</SelectItem>
                                    <SelectItem value="60">60 minutes</SelectItem>
                                    <SelectItem value="90">90 minutes</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label htmlFor="meetingUrl">Meeting URL (optional)</Label>
                                <Input id="meetingUrl" name="meetingUrl" placeholder="e.g., https://meet.google.com/xyz-abc-def" />
                              </div>
                              <Button type="submit" disabled={isScheduling}>{isScheduling ? "Scheduling..." : "Schedule Interview"}</Button>
                            </form>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 overflow-y-auto p-4">
                    {isMessagesLoading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                            <Skeleton className="h-10 w-1/2 rounded-lg" />
                          </div>
                        ))}
                      </div>
                    ) : (
                    <div className="space-y-4">
                      {messages.map((message: Message) => (
                        <div key={message.id} className={`flex items-end gap-2 ${message.senderId === session?.user?.id ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.senderId === session?.user?.id ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-slate-200'}`}>
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-1 ${message.senderId === session?.user?.id ? 'text-blue-100' : 'text-slate-500'}`}>{new Date(message.createdAt).toLocaleTimeString()}</p>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                    )}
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
