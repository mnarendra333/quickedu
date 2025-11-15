import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Courses from './pages/Courses';
import Contact from './pages/Contact';
import Team from './pages/Team';
import Testimonial from './pages/Testimonial';
import CourseDetail from './pages/CourseDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import AdminInstructors from './pages/admin/Instructors';
import Invoice from './pages/Invoice';

export default function App() {
  const location = useLocation();

  useEffect(() => {
    // Re-init carousels on route change so WOW/Owl apply to newly mounted DOM
    setTimeout(() => {
      // Hide spinner if still visible (safety in case template JS didn't run yet)
      const spinner = document.getElementById('spinner');
      if (spinner) {
        spinner.classList.remove('show');
        (spinner as HTMLElement).style.display = 'none';
        spinner.setAttribute('aria-hidden', 'true');
        // remove entirely to avoid overlay blocking clicks
        spinner.remove();
      }
      const w: any = window as any;
      const $ = (w as any).jQuery || (w as any).$;
      if ($ && typeof $.fn?.owlCarousel === 'function') {
        const header = $('.header-carousel');
        if (header.length && !header.hasClass('owl-loaded')) {
          header.owlCarousel({
            autoplay: true,
            smartSpeed: 1500,
            items: 1,
            dots: false,
            loop: true,
            nav: true,
            navText: ['<i class=\"bi bi-chevron-left\"></i>','<i class=\"bi bi-chevron-right\"></i>']
          });
        }
        const testi = $('.testimonial-carousel');
        if (testi.length && !testi.hasClass('owl-loaded')) {
          testi.owlCarousel({
            autoplay: true,
            smartSpeed: 1000,
            center: true,
            margin: 24,
            dots: true,
            loop: true,
            nav: false,
            responsive: { 0:{items:1},768:{items:2},992:{items:3} }
          });
        }
      }
    }, 0);
  }, [location]);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:slug" element={<CourseDetail />} />
        <Route path="/team" element={<Team />} />
        <Route path="/testimonial" element={<Testimonial />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/admin/instructors" element={<AdminInstructors />} />
        <Route path="/invoice/:id" element={<Invoice />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </>
  );
}
