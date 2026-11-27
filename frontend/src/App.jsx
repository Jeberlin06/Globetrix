import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WelcomeSection from './components/WelcomeSection';
import ExperienceSection from './components/ExperienceSection';
import TourPackagesSection from './components/TourPackagesSection';
import ManageBookingSection from './components/ManageBookingSection';
import TourAndBlogSection from './components/TourAndBlogSection';
import CustomersAndDestinations from './components/CustomersAndDestinations';
import Footer from './components/Footer';
import SubPageHero from './components/SubPageHero';
import Contact from './pages/Contact';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ItineraryPlannerSection from './components/ItineraryPlannerSection';

function HomePage() {
  return (
    <>
      <Hero />
      <WelcomeSection />
      <TourPackagesSection />
      <ItineraryPlannerSection/>
      <ManageBookingSection />
      <ExperienceSection />
      <TourAndBlogSection />
      <CustomersAndDestinations />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="relative min-h-screen bg-white text-gray-700">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/hotels"
              element={
                <>
                  <SubPageHero
                    title="Our Hotel & Tours"
                    subtitle="Enjoy your stay with luxury comfort."
                  />
                  <TourPackagesSection />
                  <ExperienceSection />
                </>
              }
            />
            <Route
              path="/about"
              element={
                <>
                  <SubPageHero
                    title="About Us"
                    subtitle="Discover our story and travel passion."
                  />
                  <WelcomeSection />
                </>
              }
            />
            <Route path="/contact" element={<Contact/>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}