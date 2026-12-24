const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {
    const { username, email, password } = req.body

    // 1. कोई field खाली तो नहीं
    if (!username || !email || !password) {
        return res.status(400).json({ message: "All fields are required" })
    }

    // 2. user पहले से तो नहीं है
    const isUserAlreadyExists = await userModel.findOne({
        $or: [{ username }, { email }]
    })

    if (isUserAlreadyExists) {
        return res.status(400).json({ message: "User already exists" })
    }

    // 3. password hash करो
    const hash = await bcrypt.hash(password, 10)

    // 4. database में save करो
    const user = await userModel.create({ username, email, password: hash })

    // 5. token बनाओ
    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    // 6. token को cookie में रखो
    res.cookie("token", token, { httpOnly: true })

    // 7. जवाब भेजो
    res.status(201).json({
        message: "User registered successfully",
        user: { id: user._id, username: user.username, email: user.email }
    })
}

/**
 * @name loginUserController
 * @description login a user
 * @access public
 */
async function loginUserController(req, res) {
    const { email, password } = req.body              // 1. user ka data nikalo

    const user = await userModel.findOne({ email })   // 2. _email_ ki jagah { email }

    if (!user) {
        return res.status(400).json({ message: "Invalid email or password" })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)   // 3. await zaroori

    if (!isPasswordValid) {
        return res.status(400).json({ message: "Invalid email or password" })
    }

    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token, { httpOnly: true })

    res.status(200).json({
        message: "User logged in successfully",
        user: { id: user._id, username: user.username, email: user.email }
    })
}

/**
 * @name loginUserController
 * @description clear token from user cookie also
 * @acess public 
 * 
 */


async function logoutUserController(req,res){

    const token = req.cookies.token
     console.log("Logout token:", token)
    if(token){
        const saved = await tokenBlacklistModel.create({ token })
        console.log("Saved:", saved)

    }

    res.clearCookie("token")

    res.status(200).json({
        message:"user logged out succesfully"
    })
}

/**
 * 
 * @name getMeController
 * @description get the cureent logged in user details,
 * @access private
 * 
 */


async function getMeController(req,res){
    const user = await userModel.findById(req.user.id)

    res.status(200).json({
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    })

}



module.exports = { registerUserController, loginUserController,logoutUserController,getMeController }