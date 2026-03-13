import {prisma} from "./prisma";

async function main(){
    const user = await prisma.user.create({
        data: {
            name:"Ajay",
            email:"ajay@prisma.io",
            password:"password123",
            //posts:{
             //   create: {
              //      title:"Hello World",
            //        content: "My First Post",
              //      published: true,
           //     },
            //},//
        },
        include: {
            posts: true,
        },
    });
    console.log("Created user:", user);

    const allUsers = await prisma.user.findMany({
        include: {
            posts: true,
        },
    });
    console.log("All users:", JSON.stringify(allUsers, null, 2));
}

main()
    .then(async () =>{
        await prisma.$disconnect();
    })
    .catch(async (e)=> {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });