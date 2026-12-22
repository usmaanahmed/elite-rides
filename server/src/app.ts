// Express app ka setup (middlewares aur routes yahan lagengay)
import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import airportRoutes from "./modules/airport/airport.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import healthRoutes from "./modules/health/health.routes.js";
import banAddressRoutes from "./modules/banAddress/banAddress.routes.js";
import blogRoutes from "./modules/blog/blog.routes.js";
import cityRoutes from "./modules/city/city.routes.js";
import cityRouteRoutes from "./modules/cityRoute/cityRoute.routes.js";
import congestionAddressRoutes from "./modules/congestionAddress/congestionAddress.routes.js";
import bookingRoutes from "./modules/booking/booking.routes.js";
import couponRoutes from "./modules/coupon/coupon.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import driverRoutes from "./modules/driver/driver.routes.js";
import dropdownAddressRoutes from "./modules/dropdownAddress/dropdownAddress.routes.js";
import eventRoutes from "./modules/event/event.routes.js";
import faqRoutes from "./modules/faq/faq.routes.js";
import fixedPriceRoutes from "./modules/fixedPrice/fixedPrice.routes.js";
import partnerRoutes from "./modules/partner/partner.routes.js";
import paymentRoutes from "./modules/payment/payment.routes.js";
import publicBookingRoutes from "./modules/publicBooking/publicBooking.routes.js";
import quoteRoutes from "./modules/quote/quote.routes.js";
import settingRoutes from "./modules/setting/setting.routes.js";
import supplierRoutes from "./modules/supplier/supplier.routes.js";
import surchargeAddressRoutes from "./modules/surchargeAddress/surchargeAddress.routes.js";
import surchargeDateRoutes from "./modules/surchargeDate/surchargeDate.routes.js";
import surchargeNightRoutes from "./modules/surchargeNight/surchargeNight.routes.js";
import airportRouteRoutes from "./modules/airportRoute/airportRoute.routes.js";
import portRoutes from "./modules/port/port.routes.js";
import portRouteRoutes from "./modules/portRoute/portRoute.routes.js";
import stationRoutes from "./modules/station/station.routes.js";
import stationRouteRoutes from "./modules/stationRoute/stationRoute.routes.js";
import termsRoutes from "./modules/terms/terms.routes.js";
import privacyPolicyRoutes from "./modules/privacyPolicy/privacyPolicy.routes.js";
import tourRoutes from "./modules/tour/tour.routes.js";
import vehicleRoutes from "./modules/vehicle/vehicle.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { requireAdmin } from "./middlewares/requireAdmin.js";
import { requirePermission } from "./middlewares/requirePermission.js";
import departmentRoutes from "./modules/department/department.routes.js";
import employeeRoutes from "./modules/employee/employee.routes.js";
import roleRoutes from "./modules/role/role.routes.js";

const app = express();

// Sirf CLIENT_URL me likhay hue frontend URLs ko allow karo
app.use(cors({ origin: env.clientUrls }));

// Stripe webhook ko raw body chahiye, isliye yeh express.json() se PEHLE lagta hai
app.use("/api/payments", paymentRoutes);

app.use(express.json({ limit: "20mb" }));

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Elite Rides API is running" });
});

// Upload ki hui images (car photos) browser me dikhane ke liye
// File names have a unique timestamp, so browsers can safely keep them for 30 days
app.use("/uploads", express.static(env.uploadsFolder, { maxAge: "30d", immutable: true }));

// Module routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);

// Website (customer booking) ke public routes, in par login nahi
app.use("/api/public", publicBookingRoutes);

// In se niche ke saare routes login ke peeche hain
app.use("/api/airports", requireAdmin, requirePermission("airports"), airportRoutes);
app.use("/api/airport-routes", requireAdmin, requirePermission("airports"), airportRouteRoutes);
app.use("/api/stations", requireAdmin, requirePermission("stations"), stationRoutes);
app.use("/api/station-routes", requireAdmin, requirePermission("stations"), stationRouteRoutes);
app.use("/api/ports", requireAdmin, requirePermission("ports"), portRoutes);
app.use("/api/port-routes", requireAdmin, requirePermission("ports"), portRouteRoutes);
app.use("/api/cities", requireAdmin, requirePermission("cities"), cityRoutes);
app.use("/api/city-routes", requireAdmin, requirePermission("cities"), cityRouteRoutes);
app.use("/api/settings", requireAdmin, requirePermission("settings"), settingRoutes);
app.use("/api/vehicles", requireAdmin, requirePermission("vehicles"), vehicleRoutes);
app.use("/api/dropdown-addresses", requireAdmin, requirePermission("dropdownAddresses"), dropdownAddressRoutes);
app.use("/api/ban-addresses", requireAdmin, requirePermission("banAddresses"), banAddressRoutes);
app.use("/api/congestion-addresses", requireAdmin, requirePermission("congestionAddresses"), congestionAddressRoutes);
app.use("/api/fixed-prices", requireAdmin, requirePermission("fixedPrices"), fixedPriceRoutes);
app.use("/api/surcharge-addresses", requireAdmin, requirePermission("surchargeAddresses"), surchargeAddressRoutes);
app.use("/api/surcharge-dates", requireAdmin, requirePermission("surchargeDates"), surchargeDateRoutes);
app.use("/api/surcharge-night", requireAdmin, requirePermission("surchargeNight"), surchargeNightRoutes);
app.use("/api/coupons", requireAdmin, requirePermission("coupons"), couponRoutes);
app.use("/api/quotes", requireAdmin, requirePermission("priceChecker"), quoteRoutes);
app.use("/api/bookings", requireAdmin, requirePermission("bookings"), bookingRoutes);
app.use("/api/dashboard", requireAdmin, requirePermission("dashboard"), dashboardRoutes);
app.use("/api/blogs", requireAdmin, requirePermission("blogs"), blogRoutes);
app.use("/api/events", requireAdmin, requirePermission("events"), eventRoutes);
app.use("/api/tours", requireAdmin, requirePermission("tours"), tourRoutes);
app.use("/api/drivers", requireAdmin, requirePermission("drivers"), driverRoutes);
app.use("/api/suppliers", requireAdmin, requirePermission("suppliers"), supplierRoutes);
app.use("/api/partners", requireAdmin, requirePermission("partners"), partnerRoutes);
app.use("/api/faqs", requireAdmin, requirePermission("faqs"), faqRoutes);
app.use("/api/terms", requireAdmin, requirePermission("terms"), termsRoutes);
app.use("/api/privacy-policy", requireAdmin, requirePermission("privacyPolicy"), privacyPolicyRoutes);
app.use("/api/analytics", requireAdmin, requirePermission("websiteTraffic"), analyticsRoutes);
app.use("/api/employees", requireAdmin, requirePermission("employees"), employeeRoutes);
app.use("/api/roles", requireAdmin, requirePermission("roles"), roleRoutes);
app.use("/api/departments", requireAdmin, requirePermission("departments"), departmentRoutes);

// Error handler hamesha sab se last me
app.use(errorHandler);

export default app;
