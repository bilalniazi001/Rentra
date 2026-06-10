'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Apple, 
  Play,
  Share2,
  Globe,
  ExternalLink
} from 'lucide-react';

const Footer = () => {
  const footerSections = [
    {
      title: "Our programs",
      links: [
        { label: "RENTRA+ Car Subscription", href: "/rewards" },
        { label: "RENTRA ride", href: "#" },
        { label: "Car rental deals", href: "/offers/midweek" },
        { label: "RENTRA ONE rewards program", href: "/rewards" },
        { label: "RENTRA app", href: "/app" },
      ]
    },
    {
      title: "RENTRA for business",
      links: [
        { label: "Register my business", href: "/business/register" },
        { label: "Travel agencies", href: "#" },
        { label: "Business car rental", href: "/business" },
        { label: "Business car alternatives", href: "/business" },
      ]
    },
    {
      title: "About us",
      links: [
        { label: "RENTRA group", href: "#" },
        { label: "RENTRA Magazine", href: "#" },
        { label: "RENTRA News", href: "#" },
        { label: "Investor Relations", href: "#" },
        { label: "Careers", href: "#" },
        { label: "Regine Rentra Children's Aid Foundation", href: "#" },
      ]
    }
  ];

  return (
    <footer className="bg-black border-t border-white/5 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Section: Logo & Socials */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
          <Link href="/" className="flex items-center gap-4 text-4xl font-black tracking-tighter text-white">
            <img src="/images/logo.png" alt="Rentra Logo" className="w-12 h-12 object-contain brightness-0 invert" />
            <span>RENT<span className="text-rentra-orange">RA.</span></span>
          </Link>
          <div className="flex items-center gap-6">
            <a href="#" className="p-3 bg-white/5 hover:bg-rentra-orange hover:text-white rounded-full transition-all text-white/40">
              <Share2 size={20} />
            </a>
            <a href="#" className="p-3 bg-white/5 hover:bg-rentra-orange hover:text-white rounded-full transition-all text-white/40">
              <ExternalLink size={20} />
            </a>
            <a href="#" className="p-3 bg-white/5 hover:bg-rentra-orange hover:text-white rounded-full transition-all text-white/40">
              <Globe size={20} />
            </a>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 mb-20">
          {footerSections.map((section, idx) => (
            <div key={idx} className="space-y-6">
              <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-white/30">{section.title}</h4>
              <ul className="space-y-4">
                {section.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <Link href={link.href} className="text-sm font-bold text-white/60 hover:text-rentra-orange transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* App Links & Store badges */}
        <div className="flex flex-wrap items-center gap-4 mb-20 border-b border-white/5 pb-16">
           <a href="#" className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group">
              <Apple className="text-white group-hover:text-rentra-orange transition-colors" size={24} />
              <div className="text-left">
                <p className="text-[8px] font-black text-white/30 uppercase">Download on the</p>
                <p className="text-sm font-black text-white">App Store</p>
              </div>
           </a>
           <a href="#" className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group">
              <Play className="text-white group-hover:text-rentra-orange transition-colors" size={22} />
              <div className="text-left">
                <p className="text-[8px] font-black text-white/30 uppercase">Get it on</p>
                <p className="text-sm font-black text-white">Google Play</p>
              </div>
           </a>
        </div>

        {/* Bottom Legal bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-[11px] font-bold text-white/20 uppercase tracking-widest">
           <div className="flex flex-wrap justify-center gap-6">
              <Link href="#" className="hover:text-white transition-colors">Help</Link>
              <Link href="#" className="hover:text-white transition-colors">Rental Information</Link>
              <Link href="/business" className="hover:text-white transition-colors text-rentra-orange">RENTRA for business</Link>
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms & conditions</Link>
           </div>
           <div>&copy; Rentra 2026</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
