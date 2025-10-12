const express = require("express");
const router = express.Router();

const wrapAsync = require("../utility/wrapAsync.js");
// const ExpressError = require("../utility/ExpressError.js");
// const {listingSchema} = require("../views/schema.js");
const Listing = require("../models/listings.js");
const  { isLoggedIn , isOwner , validateListing }= require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });

router.route("/") //router.route is used when sth happens for the same path or route
.get(wrapAsync(listingController.index))//index route
.post(isLoggedIn, upload.single('listing[image]'),validateListing, wrapAsync(listingController.createListing));// create route

 //New Route
 router.get("/new", isLoggedIn, listingController.renderNewForm); 

router.route("/:id")
.get(wrapAsync(listingController.showListing))//show route
.put( isLoggedIn, isOwner, upload.single('listing[image]'), validateListing ,wrapAsync(listingController.updateListing))//update route
.delete( isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));//delete route
 
 //Edit route
 router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));
 

 module.exports = router;