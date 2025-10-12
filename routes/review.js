const express = require("express");
const router = express.Router({mergeParams: true});

const wrapAsync = require("../utility/wrapAsync.js");
const ExpressError = require("../utility/ExpressError.js");
// const {reviewSchema} = require("../views/schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listings.js");
const {validateReview, isLoggedIn, isReviewAuthor} = require("../middleware.js");

const reviewController = require("../controllers/reviews.js");

//Reviews post-route
router.post("/" ,isLoggedIn , validateReview, wrapAsync(reviewController.postReview));
//reviews delete-route
router.delete("/:reviewId", isLoggedIn,isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;