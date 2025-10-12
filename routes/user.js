const express = require("express");
const router = express.Router();
const User = require("../models/user");
const wrapAsync = require("../utility/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware");

const userController = require("../controllers/users");

//SignUp routes
router.route("/signup")
.get( userController.renderSingnUpForm)
.post( wrapAsync(userController.createUser));


//Login Routes
router.route("/login")
.get(userController.renderLoginForm)
.post(saveRedirectUrl, 
    passport.authenticate("local",
         { failureRedirect: '/login', failureFlash: true }
        ),
        userController.login
);

router.get("/logout", userController.logout);

module.exports = router;