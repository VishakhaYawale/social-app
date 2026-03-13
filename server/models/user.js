import mongoose from "mongoose";



const userSchema=mongoose.Schema({
    name:{type:String,required:true},
    email:{type:String,required:true},
    username:{type:String,required:true,unique:true},
    password:{type:String,required:true, minlength: 6},

    followers:[{type:mongoose.Schema.Types.ObjectId,ref:"User",default:[]}],

    following:[{type:mongoose.Schema.Types.ObjectId,ref:"User",default:[]}]
})

const User=mongoose.model('User',userSchema)

export default User