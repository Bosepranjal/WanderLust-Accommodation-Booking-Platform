if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
};

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listings.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); 
const ExpressError = require("./utility/ExpressError.js");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRoute = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

//const Mongo_URL ='mongodb://127.0.0.1:27017/wanderlust';   
const dbUrl = process.env.ATLASDB_URL;                  //<-- to uncomment these lines, when running the app in development mode, and comment the below line.

main().then(()=>{
    console.log("connected to DB");
}).catch(err => console.log(err));

async function main(){
    await mongoose.connect(dbUrl);//connecting with with online cloud based mongoAtlas-Database
}

// async function startServer() {
//     try {
//         await mongoose.connect(dbUrl);
//         console.log("Connected to MongoDB");

//         app.listen(process.env.PORT || 8080, "0.0.0.0", () => {
//             console.log("Server started");
//         });
//     } catch (err) {
//         console.error("Database connection failed:", err);
//         process.exit(1);
//     }
// }

// startServer();

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"public")));


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 60 * 60 //in seconds
});

store.on("error",(err)=>{
    console.log("Error in MONGO SESSION-STORE", err);
});

const sessionOptions = {
    store,//mongoStore related info that is going to be used to store session info in DB
    secret: process.env.SECRET,//only for development phase not for production!
    resave: false,
    saveUninitialized: true,
    cookie:{
        expires: Date.now() + 7 *24 * 60 * 60 * 1000,// date = 7-days from now.
        maxAge: 7 *24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

// app.get("/", (req,res)=>{
//     res.send('Hi, I am root');
// });


app.use(session(sessionOptions)); //always acquired before, using routes"/any"
app.use(flash());

app.use(passport.initialize());//to initialize passport
app.use(passport.session());//such that every req knows og which session it is a part of
passport.use(new LocalStrategy(User.authenticate()));// to autheticate(signin/up) every user using LocalStrategy

passport.serializeUser(User.serializeUser());//to store user-info in session
passport.deserializeUser(User.deserializeUser());//to un-store user-info in the session, once a session ends

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;//the 'req' object can't be directly used in the ejs file, so we use 'res.locals' to access it.
    next();
});

// app.get("/demouser", async(req,res)=>{ //for demo-purpose
//     let fakeUser = new User({
//         email:"akshay@gmail.com",
//         username:"akshaySinha",
//     });

//   let registeredUser =  await User.register(fakeUser, "helloworld");//this static mtd also checks if username is Unique.
//   res.send(registeredUser);
// });


app.use("/listings", listingRoute);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// app.get("/testListings",async (req,res)=>{
//     let sampleListing = new Listing({
//         title : "My new villa",
//         description : "By the beach",
//         price : 1200,
//         location : "Calangute, Goa",
//         country : "India"
//     });

//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send('test successful.');
// })

//for wrong route url Eg: localhost:8080/random ---> Page not found.
app.all("*",(req,res,next)=>{
    next(new ExpressError(404,"Page Not Found!"));
});

//error-handling middleware <-- we here used alternate mtd for error-handling(wrapAsync)& ExpressError
app.use((err,req,res,next)=>{
    let{statusCode = 500 , message ="Something went wrong!"} = err;
    res.status(statusCode).render("error.ejs" , {message});
    // res.status(statusCode).send(message);
});

app.listen(8080,()=>{
    console.log("server is listening to port 8080");
});

// const PORT = process.env.PORT || 8080;

// app.listen(PORT, "0.0.0.0", () => {
//     console.log(`Server running on port ${PORT}`);
// });