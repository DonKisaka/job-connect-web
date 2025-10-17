import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma"; 

console.log("✅ Loading API route: /api/messages/route.ts");

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Find all messages where the user is either a sender or a receiver
    const allMessages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true,
            role: true,
            company: {
              select: { logoUrl: true }
            }
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            image: true,
            role: true,
            company: {
              select: { logoUrl: true }
            }
          },
        },
        application: {
          include: {
            job: {
              select: { title: true }
            }
          }
        },
      },
    });

    // Process all messages to group them into conversations
    const conversationsMap = new Map();

    for (const message of allMessages) {
      const otherUser =
        message.senderId === userId ? message.receiver : message.sender;
      const conversationKey = otherUser.id;

      if (!conversationsMap.has(conversationKey)) {
        // This is the first time we see this conversation partner, so we can get all their info
        const unreadCount = await prisma.message.count({
          where: {
            senderId: otherUser.id,
            receiverId: userId,
            read: false,
          },
        });
        
        conversationsMap.set(conversationKey, {
          id: otherUser.id,
          name: otherUser.name,
          logoUrl: otherUser.company?.logoUrl || otherUser.image,
          role: otherUser.role,
          lastMessage: message.content, // Since we ordered by desc, the first one is the latest
          timestamp: message.createdAt, // The timestamp of the latest message
          unreadCount: unreadCount,
          jobTitle: message.application?.job?.title,
        });
      }
    }

    const formattedConversations = Array.from(conversationsMap.values()).sort(
      (a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
    );

    return NextResponse.json(formattedConversations);
  } catch (error) {
    console.error("[MESSAGES_GET]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { receiverId, content } = await req.json();

    if (!receiverId || !content) {
      return NextResponse.json({ message: "Receiver ID and content are required" }, {
        status: 400,
      });
    }

    // Ensure the receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      return NextResponse.json({ message: "Receiver not found" }, { status: 404 });
    }

    // Business logic: Company can initiate, Job Seeker can only reply
    if (session.user.role === "JOB_SEEKER" && receiver.role === "COMPANY") {
      const existingConversation = await prisma.message.findFirst({
        where: {
          // A job seeker can only reply if the company has sent them a message first.
          // So, we check if there's any message where the sender is the company (receiverId from request)
          // and the receiver is the current job seeker (session.user.id).
          senderId: receiverId, receiverId: session.user.id
        },
      });

      if (!existingConversation) {
        return NextResponse.json(
          { message: "Job seekers can only reply to existing company conversations." },
          { status: 403 }
        );
      }
    } else if (session.user.role === "COMPANY" && receiver.role === "COMPANY") {
      return NextResponse.json({ message: "Companies cannot message other companies." }, {
        status: 403,
      });
    } else if (session.user.role === "JOB_SEEKER" && receiver.role === "JOB_SEEKER") {
      return NextResponse.json({ message: "Job seekers cannot message other job seekers." }, {
        status: 403,
      });
    }

    const newMessage = await prisma.message.create({
      data: {
        senderId: session.user.id,
        receiverId: receiverId,
        content: content,
        read: false,
      },
    });

    // Create a notification for the receiver
    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: "NEW_MESSAGE",
        message: `You have a new message from ${session.user.name || 'a user'}.`,
        link: `/dashboard/${receiver.role.toLowerCase()}/messages?conversationId=${session.user.id}`, // The sender's ID becomes the conversationId for the receiver
      },
    });

    return NextResponse.json(newMessage);
  } catch (error) {
    console.error("[MESSAGES_POST]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}