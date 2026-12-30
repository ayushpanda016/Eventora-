const OTP = require("../models/OTP.js");
const Event = require("../models/Events.js");
const {sendOTPEmail,sendBookingEmail} = require("../utils/email.js");
const Booking = require("../models/Booking.js");

const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

exports.sendBookingOTP = async (req,res) =>{
    
    const otp = generateOtp(); // otp generate kro
   
    await OTP.findOneAndDelete({email: req.user.email, action: "event_booking"}); // pehle se koi otp hai toh usse delete krr do
   
    await OTP.create({email: req.user.email, otp: otp, action: "event_booking"}); // new Otp create kro or bhejo 
   
    await sendOTPEmail(req.user.email,otp, "event_booking");
    res.json({message: "OTP sent to email"});
}

exports.bookEvent = async (req,res) =>{
   const {eventId, otp} = req.body; 
    
   const otpRecord = await OTP.findOne({email:req.user.email, otp, action:"event_booking"})
   if(!otpRecord) {
    return res.status(400).json({error: "Invalid or Expired OTP"})
   }

   const event = await Event.findById(eventId);
   if(!event) {
    return res.status(404).json({error: "Event Not Found"});
   }
   if (event.totalSeats <= 0 ){
    return res.status(400).json({error: "No seats available"});
   }

   const existingBooking = await Booking.findOne({userId: req.user._id, eventId,  status: { $ne: "cancelled" }});

   if (existingBooking) {
    return res.status(400).json({error: "You have already booked this event" });
   }

   const booking = await Booking.create({
    userId: req.user._id,
    eventId,
    status: "pending",
    paymentStatus: "non_paid",
    amount: event.ticketPrice
});

await OTP.deleteMany({email: req.user.email, action: "event_booking"});
await sendBookingEmail(req.user.email, event.title, booking._id);
 res.status(201).json({ message: "Booking created", booking });
}

exports.confirmBooking = async (req,res)=> {
    const paymentStatus = req.body.paymentStatus;
    if(!['paid', 'non_paid'].includes(paymentStatus)) {
        return res.status(400).json({error: "Invalid payment Status"});
    }
    const booking = await Booking.findById(req.params.id).populate("eventId").populate("userId"); // yaha change
    if(!booking) {
        return res.status(404).json({error: "Booking not found"});
    }

    if(booking.status === "confirmed") {
       return res.status(400).json({error: 'booking is already confirmed'});
    }

    const event = await Event.findById(booking.eventId._id);
    if(event.totalSeats <=0) {
        return res.status(400).json({error: "no seats available"})
    }
    
    booking.status = "confirmed";
    if(paymentStatus) {
        booking.paymentStatus = paymentStatus;
    }
    await booking.save();
    event.totalSeats -= 1;
    await event.save();
    
    //admin cnf booking, send email to user 
    await sendBookingEmail(booking.userId.email, event.title, booking._id);

    res.json({message: "booking confirmed"});
}

exports.getMyBooking = async (req, res)=>{
     const booking = await Booking.find({userId: req.user._id}).populate("eventId");
     res.json("bookings");
}

exports.cancelBooking = async (req,res) => {
    const booking = await Booking.findById(req.params.id);
    if(!booking){
        return res.status(404).json({error: "Booking Not found" });
    }

    if(booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({error: "Unauthorized"});
    }

    // const wasConfirmed = booking.status === "confirmed"; //ye ai

    booking.status =  "cancelled";
    await booking.save();

    if(booking.status === "confirmed") {
        const event = await Event.findById(booking.eventId._id);
        event.totalSeats += 1;
        await event.save();
    } 

    await booking.remove();
    res.json({message: "Booking cancelled"}); 
}