import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from './Navbar';
import ScrollToTop from './ScrollToTop';
import { Toaster } from 'sonner';
import { MapPin, Phone, Instagram, Facebook, Twitter, Scissors, MessageCircle } from 'lucide-react';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Toaster position="top-center" richColors />
      <Navbar />
      <main className="flex-grow pt-20">
        <Outlet />
      </main>
      <ScrollToTop />
      
      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/34958000000" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-8 left-8 z-50 bg-[#25D366] text-white p-3 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center group"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="h-7 w-7" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-500 ease-in-out whitespace-nowrap font-bold text-sm">
          WHATSAPP
        </span>
      </a>

      <footer className="bg-secondary/50 py-16 border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            <div className="space-y-4">
              <Link to="/" className="flex items-center space-x-2">
                <Scissors className="h-6 w-6 text-primary" />
                <span className="font-serif text-xl font-bold tracking-tighter">ELITE CUT</span>
              </Link>
              <p className="text-muted-foreground text-sm max-w-xs">
                Perfeccionando el arte de la barbería clásica con un toque moderno desde 2026.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-lg">CONTACTO</h4>
              <ul className="space-y-3">
                <li className="flex items-start space-x-3 text-muted-foreground hover:text-primary transition-colors">
                  <MapPin className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-sm">Calle Isaac Albéniz, 18012 Granada, España</span>
                </li>
                <li className="flex items-center space-x-3 text-muted-foreground hover:text-primary transition-colors">
                  <Phone className="h-5 w-5 text-primary shrink-0" />
                  <a href="tel:+34958000000" className="text-sm">+34 958 000 000</a>
                </li>
                <li className="flex items-center space-x-3 text-muted-foreground hover:text-[#25D366] transition-colors">
                  <MessageCircle className="h-5 w-5 text-[#25D366] shrink-0" />
                  <a href="https://wa.me/34958000000" target="_blank" rel="noopener noreferrer" className="text-sm">WhatsApp Business</a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-lg">SÍGUENOS</h4>
              <div className="flex space-x-4">
                <a href="#" className="bg-background p-3 rounded-full text-muted-foreground hover:text-primary hover:border-primary border border-border transition-all">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="bg-background p-3 rounded-full text-muted-foreground hover:text-primary hover:border-primary border border-border transition-all">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="bg-background p-3 rounded-full text-muted-foreground hover:text-primary hover:border-primary border border-border transition-all">
                  <Twitter className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-border text-center">
            <p className="text-muted-foreground text-xs uppercase tracking-widest">
              © 2026 Elite Cut Barber Shop. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
