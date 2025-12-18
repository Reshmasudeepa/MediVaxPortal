const express = require('express');
const router = express.Router();
const {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  cancelBooking
} = require('../controllers/bookingController');

// Public routes
router.route('/')
  .get(getBookings)
  .post(createBooking);


router.route('/:id')
  .get(getBooking)
  .put(updateBooking)
  .delete(cancelBooking);



module.exports = router;

