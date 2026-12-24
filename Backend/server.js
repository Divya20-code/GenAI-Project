
require("dotenv").config()
const app = require("./src/app")
const connectToDB = require("./src/config/database")
connectToDB()

app.listen(3000,()=>{
    console.log("server i srunning on the port 3000 ")

})