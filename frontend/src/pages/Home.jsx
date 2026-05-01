import React from 'react';
import Hero from '../components/sections/Hero';
import Stats from '../components/sections/Stats';
import HowItWorks from '../components/sections/HowItWorks';
import Features from '../components/sections/Features';
import Testimonials from '../components/sections/Testimonials';
import CTA from '../components/sections/CTA';

const Home = () => {
  return (
    <div className="flex-1 flex flex-col w-full h-full bg-slate-50">
      <Hero />
      <Stats />
      <HowItWorks />
      <Features />
      <Testimonials />
      <CTA />
    </div>
  );
};

export default Home;
