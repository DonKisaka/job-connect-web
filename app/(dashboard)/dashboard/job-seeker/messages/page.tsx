'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { SkeletonList } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { MessageSquare, Send, Search, Clock, MoreVertical, Calendar, Briefcase } from "lucide-react"

export default function JobSeekerMessages() {
  const { data: session, status } = useSession()
  const router = useRouter()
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

  useEffect(() => {
    if (status === "loading") return
    if (!session) { router.push('/auth/signin'); return }
    if (session.user.role !== 'JOB_SEEKER') { router.push('/dashboard/company'); return }

    fetchConversations()
  }, [session, status, router]);

  const fetchConversations = async () => {
    setIsConversationsLoading(true);
    try {
      const response = await fetch('/api/messages');
      if (response.ok) {
        const data: Conversation[] = await response.json();
        setConversations(data);
        if (data.length > 0) {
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
        const newMessageData = await response.json();
        // Optimistically update the UI with the new message
        setMessages(prev => [...prev, newMessageData]);
        // Update the conversation list with the new last message and move it to the top
        setConversations(prev => {
          const updatedConvo = { ...selectedConversation, lastMessage: newMessage, timestamp: new Date() };
          return [updatedConvo, ...prev.filter(c => c.id !== selectedConversation.id)];
        });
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

  if (status === "loading" || isConversationsLoading) {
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
      <div className="container mx-auto px-4 py-8 flex flex-col h-[calc(100vh-var(--header-height))]">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold gradient-text-primary mb-2">Messages</h1>
          <p className="text-muted-foreground">Connect with companies and manage your conversations</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 flex-1 min-h-0">
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col modern-card">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">Conversations<Badge variant="secondary" className="h-6 w-6 shrink-0 rounded-full flex items-center justify-center">{conversations.filter(c=>c.unreadCount > 0).length}</Badge></CardTitle>
                <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input placeholder="Search conversations..." value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)} className="pl-10 input-modern"/></div>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto flex-1">
                <div className="space-y-1">
                  {conversations.filter(c => 
                    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
                  ).map(convo => (
                    <div 
                      key={convo.id} 
                      onClick={() => { setSelectedConversation(convo); fetchMessages(convo.id); }}
                      className={`p-4 cursor-pointer border-b transition-colors ${selectedConversation?.id===convo.id ? 'bg-primary/10 border-l-4 border-l-primary/40' : 'hover:bg-accent/40'}`}
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-10 w-10"><AvatarImage src={convo.avatar||''} /><AvatarFallback>{convo.name?.split(' ').map((n:string)=>n[0]).join('')}</AvatarFallback></Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-primary dark:text-white truncate">{convo.name}</h3>
                            {convo.unreadCount > 0 && <Badge variant="destructive" className="ml-2">{convo.unreadCount}</Badge>}
                          </div>
                          <p className="text-sm text-slate-600 truncate mb-1">{convo.lastMessage}</p>
                          <div className="flex items-center text-xs text-slate-500"><Clock className="w-3 h-3 mr-1"/>{convo.timestamp ? new Date(convo.timestamp).toLocaleTimeString() : ''}</div>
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
                        <Avatar className="h-10 w-10"><AvatarImage src={selectedConversation.avatar||''} /><AvatarFallback>{selectedConversation.name?.split(' ').map((n:string)=>n[0]).join('')}</AvatarFallback></Avatar>
                        <div>
                          <h3 className="font-semibold text-primary dark:text-white">{selectedConversation.name}</h3>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 overflow-y-auto p-4">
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
