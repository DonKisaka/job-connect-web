import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * PATCH /api/notifications/[notificationId]/read
 * Marks a single notification as read.
 */
export async function PATCH(
  req: Request,
  { params }: { params: { notificationId: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const updatedNotification = await prisma.notification.update({
      where: {
        id: params.notificationId,
        userId: session.user.id, // Ensure user can only update their own notifications
      },
      data: {
        read: true,
      },
    });

    if (!updatedNotification) {
      return new NextResponse("Notification not found", { status: 404 });
    }

    return NextResponse.json(updatedNotification);
  } catch (error) {
    console.error("[NOTIFICATION_READ_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}