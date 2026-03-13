import express, { Router } from 'express'
import {auth} from '../middleware/auth.js'
import Upload from '../middleware/multer.js'
import { createPost, getAllPosts, getOnePost ,likes,comment,updatePost, deletePost, getUserProfile} from '../controllers/post.js'


const router=express.Router()

router.post('/:postId/likes',auth,likes)

router.post('/:postId/comment',auth,comment)

router.post('/create-post',auth,Upload.single('photo'),createPost)



router.get('/posts',auth,getAllPosts)

router.get('/posts/:id',auth,getOnePost)

router.get("/profile/:username", auth, getUserProfile);



router.put('/update/:id',auth,Upload.single('photo'),updatePost)

router.delete('/:postId/delete',auth,deletePost)

export default router