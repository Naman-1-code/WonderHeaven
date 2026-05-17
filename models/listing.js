const mongoose=require("mongoose");
const review = require("./review");
const Schema =mongoose.Schema;

const listingSchema = new Schema({
    title: {
        type:String,
        required:true
    },
    description:String,
    image:{
        type:String,
        default:"https://images.unsplash.com/photo-1545846340-a45d67f2c377?q=80&w=342&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",// for deveplor
        set:(v)=> v===""? "https://images.unsplash.com/photo-1545846340-a45d67f2c377?q=80&w=342&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D":v,// for user
    },

    price:Number,
    location:String,
    country:String,
    review:[{
        type:Schema.Types.ObjectId,
        ref:"review"

    }]
})

const listing=mongoose.model("listing",listingSchema);
module.exports=listing;