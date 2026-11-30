"use client";

import React from "react";
import { motion, useScroll, useSpring, type Variants } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { HomeHero } from "@/components/home-hero";
import { HomePartners } from "@/components/home-partners";
import { HomeCountries } from "@/components/home-countries";
import { HomeCustomerService } from "@/components/home-customer-service";
import { HomeJourneyHub } from "@/components/home-journey-hub";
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

import type { PublicPricingPackage } from "@/types/country";
import type { CustomerRep } from "@/data/customer-reps";

interface HomeDetailsProps {
  initialPackages?: PublicPricingPackage[];
  initialSupportStaff?: CustomerRep[];
}

export function HomeView({ children }: { children: React.ReactNode }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary font-sans relative transition-colors duration-300">
      {/* Dynamic Scroll Progress Bar in Brand Teal */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3.5px] bg-gradient-to-l from-[#207281] via-[#2ba0b5] to-[#0a2c3d] origin-right z-60 pointer-events-none shadow-xs"
        style={{ scaleX }}
      />

      {/* 1. Luxury Navbar */}
      <Navbar />

      <main className="flex-1 overflow-hidden">
        {/* 2. Grand Hero Section */}
        <HomeHero />
        {children}
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}

export function HomeDetails({ initialPackages, initialSupportStaff }: HomeDetailsProps) {
  return (
    <>
        {/* 3. Domestic Labor Packages & Authorized Countries (Curved Overlapping Sheet over Hero) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={slideInLeftVariants}
          className="relative z-20"
        >
          <HomeCountries initialPackages={initialPackages} />
        </motion.div>

        {/* 4. Official Platform Accreditations Strip */}
        <div className="relative z-10">
          <HomePartners />
        </div>

        {/* 5. Customer Service & Sales Team (Fade Up) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUpVariants}
        >
          <HomeCustomerService staffList={initialSupportStaff} />
        </motion.div>

        {/* 6. Frequently Asked Questions (FAQ Accordion & Instant Search) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUpVariants}
        >
          <HomeJourneyHub />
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
    </>
  );
}
