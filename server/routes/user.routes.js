import express, { Router } from 'express'
import { loginUser, registerUser ,followUser} from '../controllers/user.js'
import {auth} from '../middleware/auth.js'

const router=express.Router()

router.post('/register',registerUser)

router.post('/login',loginUser)

router.post('/follow/:id',auth,followUser)

export default router