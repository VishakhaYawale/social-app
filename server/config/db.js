import mongoose from "mongoose";

const connectDB=async()=>{
    try {
       await  mongoose.connect(process.env.mongoDBURL)
        console.log('db is connected')
    } catch (error) {
        console.log('Database connection failed')
        console.log(error)
    }
}


export default connectDB;
