const User = require("../models/user");

module.exports.renderSingnUpForm = (req,res)=>{
    res.render("users/signup.ejs");
};

module.exports.createUser = async(req,res)=>{
    try{
      let {username,email,password} = req.body;
      const newUser =  new User({email, username});
      const registeredUser =  await User.register(newUser, password);
      console.log(registeredUser);
      req.login(registeredUser, (err)=>{//req.login is a default mtd from passport for providing immidiate login functionality, after signUp.
        if(err){
          return next(err);
        }
        req.flash("success", "Welcome to WanderLust! | Registered Successfully.");
        res.redirect("/listings");
      });
    }catch(e){
       req.flash("error", e.message);
       res.redirect("/signup");
    }
  };

module.exports.renderLoginForm =  (req,res)=>{
    res.render("users/login.ejs");
};

module.exports.login = async(req,res)=>{

    req.flash("success", "Welcome-back to WanderLust! You're logged in."); 
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req,res,next)=>{
    req.logout((err)=>{
      if(err) return next(err);
      else{
         req.flash("success", "Logged out successfully.");
         res.redirect("/listings");
      }
    });
  };