import User from '../models/user.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'


export const registerUser = async (req, res) => {

    const { name, email, username, password } = req.body
    try {

        if (!name || !email || !username || !password) {
            return res.status(400).json({ message: "Pleaase fill all the blanks" })
        }

        const existingUser = await User.findOne({ email })

        if (existingUser) return res.status(400).json({ message: "Email is already register" })

        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return res.status(400).json({ message: "Username already taken" });
        }

        const hashPassword = await bcrypt.hash(password, 10)

        const user = await User.create({ name, email, username, password: hashPassword })

        res.status(200).json({ message: 'User Register Successfully' })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

export const loginUser = async (req, res) => {
    const { username, password } = req.body

    try {
        const existingUser = await User.findOne({ username })

        if (!existingUser) {
            return res.status(400).json({ message: "Invalid Credentials" })
        }

        const isMatch = await bcrypt.compare(password, existingUser.password)

        if (!isMatch) {
            return res.status(400).json({ message: "Invalid Credentials" })
        }

        const token = jwt.sign({ id: existingUser._id, name: existingUser.username, }, process.env.JWT_SECRET, { expiresIn: "7d" })

        res.status(200).json({ message: 'User Login Successfully', token: token })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

export const followUser = async (req, res) => {
  try {

    const userToFollow = await User.findById(req.params.id)
    const currentUser = await User.findById(req.user.id)

    if (!userToFollow) {
      return res.status(404).json({ message: "User not found" })
    }

    if (!currentUser.following) currentUser.following = []
    if (!userToFollow.followers) userToFollow.followers = []

    const alreadyFollowing = currentUser.following.includes(userToFollow._id)

    if (alreadyFollowing) {

      currentUser.following.pull(userToFollow._id)
      userToFollow.followers.pull(currentUser._id)

      await currentUser.save()
      await userToFollow.save()

      return res.json({ following: false })
    }

    currentUser.following.push(userToFollow._id)
    userToFollow.followers.push(currentUser._id)

    await currentUser.save()
    await userToFollow.save()

    res.json({ following: true })

  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Server Error" })
  }
}