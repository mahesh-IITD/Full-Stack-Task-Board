import { db } from "../utils/db.server";

export const createNotification = async (userId: number, message: string) => {
  return db.notification.create({
    data: {
        userId,
        message,
    },
  });
};

export const listNotifications = async (userId: number) => {
  return db.notification.findMany({
    where: {userId},
    orderBy: {createdAt: 'desc'},
  });
};

export const markNotificationAsRead = async (id: number, userId: number) => {
  const notification = await db.notification.findFirst({
    where: {
        id,
        userId
    },
  });


  if(!notification) {
    throw new Error("Notification not Found🙃")
  }

  return db.notification.update({
    where: { id },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
};

export const deleteNotification = async (id: number, userId: number) => {
  const notification = await db.notification.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!notification) {
    throw new Error('Notification not Found🙃');
  }

  await db.notification.delete({
    where: { id },
  });
};