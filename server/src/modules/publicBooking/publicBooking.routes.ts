// Website (customer) ke public URLs. In par login nahi chahiye
import { Router } from "express";
import { uploadDriverDocuments } from "../../middlewares/upload.js";
import { validate } from "../../middlewares/validate.js";
import { createBookingSchema, createFixedPriceBookingSchema, createTourBookingSchema } from "../booking/booking.validation.js";
import { addDriver } from "../driver/driver.controller.js";
import { driverSchema } from "../driver/driver.validation.js";
import { addSupplier } from "../supplier/supplier.controller.js";
import { supplierSchema } from "../supplier/supplier.validation.js";
import { quoteSchema } from "../quote/quote.validation.js";
import { addHeartbeat, addPageView, removeLiveVisitor } from "../analytics/analytics.controller.js";
import { heartbeatSchema, pageViewSchema } from "../analytics/analytics.validation.js";
import {
  addPublicBlogView,
  addPublicBooking,
  addPublicFixedPriceBooking,
  addPublicTourBooking,
  getPublicQuotePrices,
  payPublicBookingByCard,
  readPublicAirport,
  readPublicAirports,
  readPublicBlog,
  readPublicBlogs,
  readPublicBooking,
  readPublicCities,
  readPublicCity,
  readPublicDropdownAddresses,
  readPublicEvent,
  readPublicEvents,
  readPublicFaqs,
  readPublicPartners,
  readPublicPort,
  readPublicPorts,
  readPublicSettings,
  readPublicStation,
  readPublicStations,
  readPublicTerms,
  readPublicPrivacyPolicy,
  readPublicTour,
  readPublicTours,
  readPublicVehicles,
} from "./publicBooking.controller.js";

const router = Router();

router.get("/settings", readPublicSettings);
router.get("/vehicles", readPublicVehicles);
router.get("/airports", readPublicAirports);
router.get("/airports/:id", readPublicAirport);
router.get("/stations", readPublicStations);
router.get("/stations/:id", readPublicStation);
router.get("/ports", readPublicPorts);
router.get("/ports/:id", readPublicPort);
router.get("/cities", readPublicCities);
router.get("/cities/:id", readPublicCity);
router.get("/faqs", readPublicFaqs);
router.get("/partners", readPublicPartners);
router.get("/terms", readPublicTerms);
router.get("/privacy-policy", readPublicPrivacyPolicy);
router.get("/blogs", readPublicBlogs);
router.get("/blogs/:slug", readPublicBlog);
router.post("/blogs/:slug/view", addPublicBlogView);
router.get("/tours", readPublicTours);
router.get("/tours/:id", readPublicTour);
router.get("/events", readPublicEvents);
router.get("/events/:id", readPublicEvent);
router.post("/tour-bookings", validate(createTourBookingSchema), addPublicTourBooking);
router.post("/fixed-price-bookings", validate(createFixedPriceBookingSchema), addPublicFixedPriceBooking);
router.post("/drivers", uploadDriverDocuments, validate(driverSchema), addDriver);
router.post("/suppliers", validate(supplierSchema), addSupplier);
router.get("/dropdown-addresses", readPublicDropdownAddresses);
router.post("/quotes", validate(quoteSchema), getPublicQuotePrices);
router.post("/bookings", validate(createBookingSchema), addPublicBooking);
// :reference = thank-you link ka secret code (booking number nahi)
router.get("/bookings/:reference", readPublicBooking);
router.post("/bookings/:reference/checkout", payPublicBookingByCard);
// Website analytics: page khola, abhi bhi site par hai, tab band kiya.
// URL me "analytics" jaisa lafz nahi rakha, warna ad-blockers yeh requests rok dete hain
router.post("/presence/page", validate(pageViewSchema), addPageView);
router.post("/presence/ping", validate(heartbeatSchema), addHeartbeat);
router.post("/presence/leave/:tabId", removeLiveVisitor);

export default router;
