const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
 const mongoose = require("mongoose")
const authRoutes = require("./routes/auth.js")

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

//Routes
app.use("/api/auth", authRoutes);
app.use("/api/events",require("./routes/event.js"));
app.use("/api/auth", require("./routes/booking.js"));


//Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)

.then(() =>{
    console.log("Connected to MongoDB");
    
})
.catch((error)=>{
    console.log("Error To Connecte to MongoDB", error);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>{
    console.log(`Server is running on Port ${PORT}`);
    
})