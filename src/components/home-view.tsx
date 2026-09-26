"use client";

import React from "react";
import { motion, useScroll, useSpring, type Variants } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { HomeHero } from "@/components/home-hero";
import { HomePartners } from "@/components/home-partners";
import { HomeServices } from "@/components/home-services";
import { HomeCountries } from "@/components/home-countries";
import { HomeCustomerService } from "@/components/home-customer-service";
import { HomeJourneyHub } from "@/components/home-journey-hub";
import { HomeReviews } from "@/components/home-reviews";
import { HomeContact } from "@/components/home-contact";

// 1. Elegant Fade Up (نقية وهادئة)
const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

// 2. Blur & Glass Reveal (ظهور ضبابي فاخر وعصري)
const blurRevealVariants: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

// 3. Slide in From Left (دخول انسيابي متباين من اليسار لكسر الرتابة)
const slideInLeftVariants: Variants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.75,
      ease: "easeOut",
    },
  },
};

// 4. Perspective Zoom Reveal (تكبير عميق للأقسام التفاعلية وآراء العملاء)
const zoomRevealVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
};

export function HomeView() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-[#207281]/20 selection:text-[#207281] font-sans relative">
      {/* Dynamic Scroll Progress Bar in Brand Teal & Gold */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3.5px] bg-gradient-to-l from-[#207281] via-[#2ba0b5] to-[#f59e0b] origin-right z-60 pointer-events-none shadow-xs"
        style={{ scaleX }}
      />

      {/* 1. Luxury Navbar */}
      <Navbar />

      <main className="flex-1 overflow-hidden">
        {/* 2. Grand Hero Section with Smooth Scale & Soft Fade */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          <HomeHero />
        </motion.div>

        {/* 3. Official Platform Accreditations Strip (Fade Up) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={fadeUpVariants}
        >
          <HomePartners />
        </motion.div>

        {/* 4. Comprehensive Recruitment Services (Modern Blur & Glass Reveal) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={blurRevealVariants}
        >
          <HomeServices />
        </motion.div>

        {/* 5. Domestic Labor Packages & Authorized Countries (Mobile Touch Carousel Slider) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={slideInLeftVariants}
        >
          <HomeCountries />
        </motion.div>

        {/* 6. Customer Service & Sales Team (Fade Up) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUpVariants}
        >
          <HomeCustomerService />
        </motion.div>

        {/* 7. Unified Recruitment Knowledge & Journey Hub (Tabs: Steps, Requirements, FAQs) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUpVariants}
        >
          <HomeJourneyHub />
        </motion.div>

        {/* 8. Google 4.9 Reviews & Testimonials (Perspective Zoom Reveal) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={zoomRevealVariants}
        >
          <HomeReviews />
        </motion.div>

        {/* 9. Direct Contact Form & Office HQ (Classic Smooth Fade Up) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUpVariants}
        >
          <HomeContact />
        </motion.div>
      </main>

      {/* 10. Luxury Multi-Column Footer */}
      <Footer />

      {/* 11. Floating Support Widget */}
      <FloatingContact />
    </div>
  );
}
