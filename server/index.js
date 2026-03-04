
import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import connectDB from './config/db.js'
import userRoutes from './routes/user.routes.js'
import postRoutes from './routes/post.routes.js'
import Upload from './middleware/multer.js'
import cors from 'cors'
import path from 'path'
const app=express()

import { fileURLToPath } from 'url'

const __filename=fileURLToPath(import.meta.url)
const __dirname=path.dirname(__filename)

const uploadPath=path.join(__dirname,'uploads')




const port=process.env.port || 5000
connectDB()

app.use(cors())
app.use(express.json())

app.use('/uploads',express.static(uploadPath))

app.use('/api/v1/auth',userRoutes)
app.use('/api/v1/post',postRoutes)


app.listen(port,()=>{
    console.log(`server is running at ${port}`)
})

