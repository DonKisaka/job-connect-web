import { NextResponse } from "next/server";
import { getServerSession }
 from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic"; // Ensure dynamic rendering for params

export async function GET(
  req: Request,
  { params }: { params: { conversationId: string } }
) {
  const { conversationId: otherUserId } = params;

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const currentUserId = session.user.id;

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: currentUserId },
        ],
      },
      orderBy: {
        createdAt: "asc", // Order chronologically
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        application: {
          include: {
            job: {
              select: {
                status: true,
                applicationDeadline: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("[MESSAGES_USER_GET]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { conversationId: string } }
) {
  const { conversationId: otherUserId } = params;

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const currentUserId = session.user.id;

    // Mark all messages from otherUserId to currentUserId as read
    await prisma.message.updateMany({
      where: {
        senderId: otherUserId,
        receiverId: currentUserId,
        read: false,
      },
      data: {
        read: true,
      },
    });

    return new NextResponse("Messages marked as read", { status: 200 });
  } catch (error) {
    console.error("[MESSAGES_USER_PUT]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}