// Website ke public requests lo, service se kaam karwao, response bhejo
import { Request, Response } from "express";
import {
  countPublicBlogView,
  createPublicBooking,
  createPublicFixedPriceBooking,
  createPublicTourBooking,
  getPublicAirport,
  getPublicAirports,
  getPublicBlog,
  getPublicBlogs,
  getPublicBooking,
  getPublicCities,
  getPublicCity,
  getPublicDropdownAddresses,
  getPublicEvent,
  getPublicEvents,
  getPublicFaqs,
  getPublicPartners,
  getPublicQuote,
  getPublicSettings,
  getPublicPort,
  getPublicPorts,
  getPublicStation,
  getPublicStations,
  getPublicTerms,
  getPublicPrivacyPolicy,
  getPublicTour,
  getPublicTours,
  getPublicVehicles,
  startPublicCardPayment,
} from "./publicBooking.service.js";

// GET /api/public/settings
export async function readPublicSettings(req: Request, res: Response) {
  const settings = await getPublicSettings();
  res.json(settings);
}

// GET /api/public/vehicles
export async function readPublicVehicles(req: Request, res: Response) {
  const vehicles = await getPublicVehicles();
  res.json(vehicles);
}

// GET /api/public/airports
export async function readPublicAirports(req: Request, res: Response) {
  const airports = await getPublicAirports();
  res.json(airports);
}

// GET /api/public/airports/:id
export async function readPublicAirport(req: Request<{ id: string }>, res: Response) {
  const airport = await getPublicAirport(req.params.id);
  res.json(airport);
}

// GET /api/public/stations
export async function readPublicStations(req: Request, res: Response) {
  const stations = await getPublicStations();
  res.json(stations);
}

// GET /api/public/stations/:id
export async function readPublicStation(req: Request<{ id: string }>, res: Response) {
  const station = await getPublicStation(req.params.id);
  res.json(station);
}

// GET /api/public/ports
export async function readPublicPorts(req: Request, res: Response) {
  const ports = await getPublicPorts();
  res.json(ports);
}

// GET /api/public/ports/:id
export async function readPublicPort(req: Request<{ id: string }>, res: Response) {
  const port = await getPublicPort(req.params.id);
  res.json(port);
}

// GET /api/public/cities
export async function readPublicCities(req: Request, res: Response) {
  const cities = await getPublicCities();
  res.json(cities);
}

// GET /api/public/cities/:id
export async function readPublicCity(req: Request<{ id: string }>, res: Response) {
  const city = await getPublicCity(req.params.id);
  res.json(city);
}

// GET /api/public/faqs
export async function readPublicFaqs(req: Request, res: Response) {
  const faqs = await getPublicFaqs();
  res.json(faqs);
}

// GET /api/public/terms
export async function readPublicTerms(req: Request, res: Response) {
  const terms = await getPublicTerms();
  res.json(terms);
}

// GET /api/public/tours
export async function readPublicTours(req: Request, res: Response) {
  const tours = await getPublicTours();
  res.json(tours);
}

// GET /api/public/tours/:id
export async function readPublicTour(req: Request<{ id: string }>, res: Response) {
  const tour = await getPublicTour(req.params.id);
  res.json(tour);
}

// GET /api/public/events
export async function readPublicEvents(req: Request, res: Response) {
  const events = await getPublicEvents();
  res.json(events);
}

// GET /api/public/events/:id
export async function readPublicEvent(req: Request<{ id: string }>, res: Response) {
  const event = await getPublicEvent(req.params.id);
  res.json(event);
}

// POST /api/public/tour-bookings
export async function addPublicTourBooking(req: Request, res: Response) {
  const result = await createPublicTourBooking(req.body);
  res.status(201).json(result);
}

// POST /api/public/fixed-price-bookings
export async function addPublicFixedPriceBooking(req: Request, res: Response) {
  const result = await createPublicFixedPriceBooking(req.body);
  res.status(201).json(result);
}

// GET /api/public/dropdown-addresses
export async function readPublicDropdownAddresses(req: Request, res: Response) {
  const addresses = await getPublicDropdownAddresses();
  res.json(addresses);
}

// POST /api/public/quotes
export async function getPublicQuotePrices(req: Request, res: Response) {
  const quote = await getPublicQuote(req.body);
  res.json(quote);
}

// POST /api/public/bookings
export async function addPublicBooking(req: Request, res: Response) {
  const result = await createPublicBooking(req.body);
  res.status(201).json(result);
}

// GET /api/public/bookings/:reference
export async function readPublicBooking(req: Request<{ reference: string }>, res: Response) {
  const booking = await getPublicBooking(req.params.reference);
  res.json(booking);
}

// POST /api/public/bookings/:reference/checkout
export async function payPublicBookingByCard(req: Request<{ reference: string }>, res: Response) {
  const result = await startPublicCardPayment(req.params.reference);
  res.json(result);
}

// GET /api/public/blogs
export async function readPublicBlogs(req: Request, res: Response) {
  const blogs = await getPublicBlogs();
  res.json(blogs);
}

// GET /api/public/blogs/:slug
export async function readPublicBlog(req: Request<{ slug: string }>, res: Response) {
  const blog = await getPublicBlog(req.params.slug);
  res.json(blog);
}

// POST /api/public/blogs/:slug/view (website blog khulne par ek view ginti hai)
export async function addPublicBlogView(req: Request<{ slug: string }>, res: Response) {
  await countPublicBlogView(req.params.slug);
  res.status(204).end();
}

// GET /api/public/privacy-policy
export async function readPublicPrivacyPolicy(req: Request, res: Response) {
  const privacyPolicy = await getPublicPrivacyPolicy();
  res.json(privacyPolicy);
}

// GET /api/public/partners
export async function readPublicPartners(req: Request, res: Response) {
  const partners = await getPublicPartners();
  res.json(partners);
}
