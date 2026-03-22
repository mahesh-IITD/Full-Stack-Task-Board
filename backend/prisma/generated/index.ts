// import {prisma} from "../lib/prisma";

// async function main(){
//     const user = await prisma.user.create({
//         data: {
//             username:"Ajay",
//             email:"ajay@prisma.io",
//             password:"password123",
//         }
//     });
//     console.log("Created user:", user);

//     const project = await prisma.project.create({
//         data: {
//             name: "Task Board",
//             description: "Backend create",
//             ownerId: user.id
//         }
//     });
//     console.log("Created Project:", project);

//     const board = await prisma.board.create({
//         data: {
//             name: "Kanban Board:Todo",
//             projectId: project.id
//         }
//     });
//     console.log("Created Board:", board);

//     const task = await prisma.task.create({
//         data: {
//             title: "Implementing Backend",
//             description: "APIs",
//             boardId: board.id,
//             assigneeId: user.id,
//             reporterId: user.id
//         }
//     });
//     console.log("Created Task:", task);

//     const comment = await prisma.comment.create({
//         data: {
//             comment: "Still working on Backend",
//             taskId: task.id,
//             userId: user.id
//         }
//     });
//     console.log("Created comment:", comment);

//     const notification = await prisma.notification.create({
//         data: {
//             message: "Assigned To New Project ",
//             userId: user.id
//         }
//     });
//     console.log("Created Notification:", notification);

//     const history = await prisma.taskHistory.create({
//         data: {
//             action: "status change",
//             oldAction: "TODO",
//             newAction: "IN_PROGRESS",
//             taskId: task.id
//         }
//     });
//     console.log("Created History:", history);
// }


// main()
//     .then(async () =>{
//         await prisma.$disconnect();
//     })
//     .catch(async (e)=> {
//         console.error(e);
//         await prisma.$disconnect();
//         process.exit(1);
//     });