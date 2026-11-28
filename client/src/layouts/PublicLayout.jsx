import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CustomCursor from '../components/CustomCursor';
import BackToTop from '../components/BackToTop';
import { useTheme } from '../context/ThemeContext';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const { surfaceMode } = useTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        surfaceMode === 'porcelain'
          ? 'bg-[#F1EBDD] text-[#251727]'
          : 'bg-[#211421] text-[#F6F0E7]'
      }`}
    >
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
