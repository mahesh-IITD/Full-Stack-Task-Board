import {db} from '../utils/db.server';
import * as NotificationService from './notificationsrv';

const mentionRegex = /@([a-z A-Z 0-9_]+)/g;

const extractMentions= (text:string): string[] => {
    const mentions: string[] = [];
    let match:RegExpExecArray | null;
    while((match=mentionRegex.exec(text))!==null){
        mentions.push(match[1]);
    } return [...new Set(mentions)];
};

const createCommentHistory =async(taskId: number, action:string, oldAction?:string, newAction?:string,actorId?:number)=>{
    await db.taskHistory.create({
        data: {
            taskId,
            action,
            oldAction,
            newAction,
            actorId,
        },
    });
};

export const createComment= async(data:{taskId:number; userId:number; comment:string}) => {
    const created = await db.comment.create({
        data,
        include:{
            user:{
                select:{
                    id:true,
                    username:true,
                    email:true,
                },
            },
        },
    });

    await createCommentHistory(created.taskId, "Comment_Added", undefined, created.comment, created.userId);
    
    const mentions= extractMentions(created.comment);
    if(mentions.length){
        const users=await db.user.findMany({
            where:{username:{in:mentions}},
            select:{id:true},
        });
        await Promise.all(
            users
                .filter((user:{id:number})=>user.id!==created.userId)
                .map((user:{id:number})=>
                    NotificationService.createNotification(user.id, `You mentioned in comment on task #${created.taskId}`))
        );
    }

    const task = await db.task.findUnique({where:{id:created.taskId}});
    if(task?.assigneeId && task.assigneeId!== created.userId){
        await NotificationService.createNotification(task.assigneeId, `New Comment Added on Task: ${task.title}`);
    }
    return created;
}

export const updateOwnComment = async (id:number, userId: number, comment:string) => {
    const existing = await db.comment.findUnique({where:{id}});
    if(!existing){
        throw new Error("No Comment Found");
    }
    if(existing.userId!==userId){
        throw new Error("You Can Edit Your Comment");
    }
    const updated = await db.comment.update({
        where:{id},
        data:{comment},
    });

    await createCommentHistory(updated.taskId, "Comment_Edited", existing.comment, updated.comment, userId);
    return updated;
};

export const deleteOwnComment = async (id:number, userId: number) => {
  const existing = await db.comment.findUnique({where: { id },});

  if (!existing) {
    throw new Error("No Comment Found");
  }
  if (existing.userId !== userId) {
    throw new Error("You can delete your own comment");
  }

  await db.comment.delete({where: { id },});

  await createCommentHistory(
    existing.taskId,
    "COMMENT_DELETED",
    existing.comment,
    undefined,
    userId
  );
};

export const listTaskComments = async (taskId: number) => {
  return db.comment.findMany({
    where: { taskId },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
};