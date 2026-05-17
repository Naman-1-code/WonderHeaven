const express =require("express");
const path= require('path');
const app=express();
const listing =require("./models/listing.js");
const review=require("./models/review.js");
const User=require("./models/user.js");
const {isloggedin} = require("./middleware.js");

// connecting to mongo  
const { default: mongoose } = require("mongoose");
const Mongourl = "mongodb://127.0.0.1:27017/WonderHeaven";   
async function main() {
    await mongoose.connect(Mongourl)
}



// express-session store
const session=require("express-session");
const sessionOptions ={
  secret: "mysupersecretkey",   // 🔐 change this in production
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // ⏳ 3 days
    maxAge: 1000 * 60 * 60 * 24 * 7,               // ⏳ 3 days
    httpOnly: true                                // 🔒 security
  }
};

app.use(session(sessionOptions));


//require passport (athentication)
const passport= require("passport");
const LocalStrategy=require("passport-local");


// initialize passport middleware
app.use(passport.initialize());
app.use(passport.session());     // connect passport -> session
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



// using connect-flash
const flash = require("connect-flash");
app.use(flash());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.userinfo =req.user;
  next();
});



app.get("/test",(req,res)=>{
   res.cookie("truth","ram");
  res.send("hello brother welcome back");
 
})

//require our error handle
 const ExpressError =require("./utils/Expresserror.js");
 const wrapAsync= require("./utils/wrapAsync.js")

// require joi model schema
const{reviewSchema}= require("./schema.js");


//setting ejs-layout(for repeating template -navbar ,footer)
const expressLayouts = require("express-ejs-layouts"); 
app.use(expressLayouts);
app.set("layout", "layouts/boilerplate"); 

 // setting view engine 

app.set("view engine","ejs");
app.set("views", path.join(__dirname,"view"));
app.use(express.static(path.join(__dirname,"/public")));


// setting for req.param
app.use(express.urlencoded({extended:true}))

// setting for method override( post->patch)
const methodoverride=require("method-override");
const { localsName } = require("ejs");
const { errorMonitor } = require("stream");
app.use(methodoverride("_method"));

// calling main() function(preparing condition of if then)
main().then(()=>{
    console.log("connect to mongno database");
}).catch( (err)=>{
   console.log(err)
});




const port= 3000;
app.listen(port,()=>{
    console.log(" hey boss !! sever is working")
});



app.get("/demouser", async (req, res) => {
  let fakeUser = new User({
    email: "new@gmail.com",
    username: "delta",
  });

  let registeredUser = await User.register(fakeUser, "helloworld");

  res.send(registeredUser);
});



 // home page

app.get("/listing",wrapAsync (async(req,res)=>{
    const allListing= await listing.find({});
    res.render("index.ejs",{allListing});
})
);

//create new instance


app.get("/listing/new",isloggedin,(req,res)=>{

    res.render("new.ejs");
});


app.post("/listing",isloggedin,wrapAsync ( async(req,res)=>{
 const name =req.body;

  if(!name){
  throw new ExpressError(400,"Please Send Valid Data brooo");
}

  const newdata=new listing(name);
  await newdata.save();
   req.flash("success", "List Added  Successfully!");
   console.log(res.locals.success);
  res.redirect("/listing");
})
);

//show route 

app.get("/listing/:id",wrapAsync ( async (req,res)=>{
  const{id}=req.params;
       const selectedlisting = await listing.findById(id).populate("review");
      
      if(!selectedlisting) {
    req.flash("error", "Listing you requested for does not exist!");
    res.redirect("/listing");
}

       res.render("show.ejs",{selectedlisting});
})
);

//edit route

app.get("/listing/:id/edit",isloggedin, wrapAsync( async(req,res)=>{
   const {id} =req.params;
   const post= await listing.findById(id);
   res.render("edit.ejs",{post});
})
);

//update route

app.put("/listing/:id/update",isloggedin,wrapAsync( async(req,res)=>{
const {id}=req.params;
const name=req.body;

 if(!name){
  throw new ExpressError(400,"Please Send Valid Data brooo");
}
console.log(name);
 await listing.findByIdAndUpdate(id,{...name});
  req.flash("success", "List Updated Successfully!");
 res.redirect("/listing");
})
);

// delete route
app.get("/listing/:id/delete",isloggedin, async(req,res)=>{
         const {id} =req.params;
      await  listing.findByIdAndDelete(id);
      req.flash("success", "List Deleted Successfully!");
      console.log(res.locals.success);
      res.redirect("/listing");
})




// review validation middleware (joi)

const validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body.data);

  if (error) {
    const msg = error.details.map(el => el.message).join(",");
    throw new ExpressError(400, msg);
  } else {
    next();
  }
};


//rewiew route
app.post("/listing/:id/review",wrapAsync (async(req,res)=>{

  const {id}=req.params;
  let newlisting=await listing.findById(id);
  const {data}= req.body;
  
 const addreview= new review(data);
 console.log(data);
   console.log("heyyyy");
 console.log(addreview);

  newlisting.review.push(addreview);
  await addreview.save();
  await newlisting.save();

  req.flash("success", "Review Added Successfully!");

  res.redirect(`/listing/${newlisting.id}`);

})
);

// delete review route
app.delete("/listing/:id/review/:reviewid", wrapAsync (async(req,res)=>{
   let {id,reviewid}=req.params;
   
   await listing.findByIdAndUpdate(id, { $pull: {review :reviewid} } );
   await review.findByIdAndDelete(reviewid);

   req.flash("success", "Review Deleted Successfully!");
   res.redirect(`/listing/${id}`);
})
);

// Our Error Handling Middleware

app.use((err, req, res, next) => {
  const { statusCode = 400, message = "Something went wrong" } = err;
  res.render("error.ejs" ,{err});
 
});



// sign up routes

app.get("/signup",  (req,res)=>{
   res.render("./user/signup.ejs");
})

app.post("/signup",
  wrapAsync(async(req,res)=>{
  try{
    let { username, email, password } = req.body;
    console.log(req.body);

    const newUser = new User({ email, username });

    const registeredUser = await User.register(newUser, password);

    console.log(registeredUser);

    req.flash("success", "Welcome to Wanderlust!");
    res.redirect("/listing");
}
catch(e){
  req.flash("error",e.message);
  res.redirect("/signup");
}
}));



//login routes

app.get("/login",  (req,res)=>{
   res.render("./user/login.ejs");
})

app.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
    }),
    async (req, res) => {
        req.flash("success", "Welcome back to Wanderlust!");
        res.redirect("/listing");
    }
);


// logout route 

app.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "You are logged out!");
    res.redirect("/listing");
  });
});