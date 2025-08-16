import mongoose, { mongo } from "mongoose"
export const ConnectDB = async () => {
    try {
        mongoose.connection.on("connected", ()=> console.log("Database Connected"));
        await mongoose.connect(`${process.env.MONGODB_URL}/Chat-app`);
    } catch (error) {
        console.log(error);
    }
}