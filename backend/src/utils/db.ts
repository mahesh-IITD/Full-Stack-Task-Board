import mongoose from "mongoose";

export const connectDB: () => Promise<void> = async () => {
    try{

        await mongoose.connect(process.env.MONGO_URI as string);
        console.log("Connect to DB")

    } catch (error: any){
        console.log("Error", error.message);
        process.exit(1)
    }
};
   