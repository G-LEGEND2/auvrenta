import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import Listing from "./pages/Listing.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminListingForm from "./pages/AdminListingForm.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import SelfViewingTerms from "./pages/SelfViewingTerms.jsx";
import SelfViewingSchedule from "./pages/SelfViewingSchedule.jsx";
import SelfViewingForm from "./pages/SelfViewingForm.jsx";
import SelfViewingSuccess from "./pages/SelfViewingSuccess.jsx";
import AdminViewings from "./pages/AdminViewings.jsx";
import Career from "./pages/Career.jsx";
import AdminCareer from "./pages/AdminCareer.jsx";
import RentalApplication from "./pages/RentalApplication.jsx";
import AdminRentals from "./pages/AdminRentals.jsx";

export default function App() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/listing/:id" element={<Listing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/new" element={<AdminRoute><AdminListingForm /></AdminRoute>} />
          <Route path="/admin/edit/:id" element={<AdminRoute><AdminListingForm /></AdminRoute>} />
          <Route path="/admin/viewings" element={<AdminRoute><AdminViewings /></AdminRoute>} />

          <Route path="/self-viewing/terms/:id" element={<SelfViewingTerms />} />
          <Route path="/self-viewing/schedule/:id" element={<SelfViewingSchedule />} />
          <Route path="/self-viewing/form/:id" element={<SelfViewingForm />} />
          <Route path="/self-viewing/success/:ref" element={<SelfViewingSuccess />} />
          <Route path="/career" element={<Career />} />
          <Route path="/rental-application/:id" element={<RentalApplication />} />
          <Route path="/admin/rentals" element={<AdminRoute><AdminRentals /></AdminRoute>} />
          <Route path="/admin/career" element={<AdminRoute><AdminCareer /></AdminRoute>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
