import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CustomCursor from '../components/CustomCursor';
import BackToTop from '../components/BackToTop';

export default function PublicLayout() {
  const { pathname } = useLocation();

  return (
    <div className="us-surface min-h-screen transition-colors duration-300">
      <div className="grain-layer" aria-hidden="true" />
      <CustomCursor />
      <Navbar />
      <motion.main
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28 }}
      >
        <Outlet />
      </motion.main>
      <Footer />
      <BackToTop />
    </div>
  );
}
