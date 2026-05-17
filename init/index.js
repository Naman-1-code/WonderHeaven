const mongoose=require("mongoose");
 const listing=require("../models/listing.js");
 const data=require("./data.js");

 const mongourl="mongodb://127.0.0.1:27017/WonderHeaven";
 async function Main(){
   await mongoose.connect(mongourl);
 }

 Main().then(()=>{
    console.log("connected to mongodatabase");
 }).catch((err)=>{
    console.log(err);
 });

const initdb= async()=>{
   await listing.deleteMany({});
   await listing.insertMany(data.data);
   console.log("data is inserted");
};

initdb();