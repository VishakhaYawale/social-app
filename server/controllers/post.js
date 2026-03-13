import {Post} from '../models/post.js'
import User from '../models/user.js'
import { Comment } from '../models/comment.js'

export const createPost=async(req,res)=>{
    const{caption}=req.body

    try {

        if(!req.file){
            return res.status(400).json({message:"Image required"})
        }
        const image=`http://localhost:8000/uploads/${req.file.filename}`
      
        await Post.create({image,caption,author:req.user.id})

        res.status(201).json({message:'Post created Suceessfully'})

    } catch (error) {
        res.status(500).json({message:error})
    }
}


export const getAllPosts=async(req,res)=>{
    try {
        
       
        const posts=await Post.find().populate("author","username profilePic")
                                     .sort({createdAt:-1})

    
        const postWithComments=await Promise.all(posts.map(async(post)=>{
            const commentCount=await Comment.countDocuments({
                post:post._id
            })

            return {
                ...post._doc,
                commentCount
            }
        }))
        res.status(200).json(postWithComments)
    } catch (error) {
        res.status(500).json({message:error.message})
    }
}


export const getOnePost=async(req,res)=>{
    const {id}=req.params
    try {

       const post=await Post.findById(id).populate('author','username profilePic')
                                       .populate('likes','username profilePic')

        if(!post){
            return res.status(404).json({message:"Post not found"})
        }                              
                         
        const comment=await Comment.find({post:id}).populate("user","username profilePic")
                                                   .sort({createdAt:-1})

    
        res.status(200).json({post:post,comment:comment})

    } catch (error) {
        res.status(500).json({message:error})
    }
}


export const likes=async(req,res)=>{
    try {
        const result=await Post.findById(req.params.postId)     

        if (!result) {
            return res.status(404).json({ message: "Post not found" });
        }

        if(result.likes.includes(req.user.id)){
            result.likes.pull(req.user.id)
        }else{
            result.likes.push(req.user.id)
        }

        await result.save()

        //res.status(200).json({message:"like updated",result})
        res.status(200).json({message:"Liked Updated",likesCount:result.likes.length,liked:result.likes.includes(req.user.id)})
        
    } catch (error) {
        res.status(500).json({message:error})
    }
}

export const comment=async(req,res)=>{

    const {text}=req.body
    const {postId}=req.params
    
    try {
        
        const post=await Post.findById(postId)

        console.log(post)

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        console.log(post)

        const newComment=await Comment.create({text,post:postId,user:req.user.id})

        //const populatedComment=await Comment.findById(newComment._id)
                                            //.populate("user","username profilePic")

        const populatedComment=await newComment.populate("user","username profilePic")

        res.status(201).json({message:"Comment Created Successfully ",newComment:populatedComment})


    } catch (error) {
        res.status(500).json({message:error})
    }
}


export const updatePost=async(req,res)=>{
    const {id}=req.params
    const{caption}=req.body

    try {
        const post=await Post.findById(id)

        if(!post) return res.status(404).json({message:"Post not Found"})

        if(post.author.toString()!==req.user.id){
            return res.status(403).json({message:"Not Authorized"})
        }

        if(caption){
            post.caption=caption
        }

        if(req.file){
            post.image=`http://localhost:8000/uploads/${req.file.filename}`
        }

        await post.save()

        res.status(200).json({message:"Post Updated Successfully",post})

    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

export const deletePost=async(req,res)=>{
    const{postId}=req.params

    try {
        const post=await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        if(post.author.toString()!==req.user.id){
            return res.status(403).json({message:"Not Authorized"})
        }
        await Comment.deleteMany({ post: postId})

        await Post.findByIdAndDelete(postId)

        res.status(200).json({message:"Post Deleted Successfully"})

    } catch (error) {
        res.status(500).json({message:error.message})
    }
}


export const getUserProfile=async(req,res)=>{
    try {
         const {username}=req.params

         const user=await User.findOne({username}).select("-password")

         if(!user){
            return res.status(404).json({message:"User not found"})
         }

         const posts=await Post.find({author:user._id})
         .populate("author","username profilePic")
         .sort({createdAt:-1})

         const postCount=posts.length

         const postWithComments=await Promise.all(
            posts.map(async(post)=>{
                const commentCount=await Comment.countDocuments({
                    post:post._id
                })
                
                return {...post._doc,commentCount}
            })
         )

         const isCurrentUser=user._id.toString()===req.user.id

         res.status(200).json({user:{...user._doc,isCurrentUser},posts:postWithComments,postCount:postWithComments.length})

    } catch (error) {
        res.status(500).json({message:error.message})
    }
}
