import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Clock, Navigation, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/button';

const MapPage = () => {
  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4">DÓNDE ENCONTRARNOS</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Estamos ubicados en el corazón de la ciudad, listos para brindarte el mejor servicio.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Real Google Maps Embed */}
          <div className="relative h-[500px] w-full bg-muted rounded-xl overflow-hidden border border-border">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3178.964448536417!2d-3.6066!3d37.1895!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd71fc9661057801%3A0x40340f3be4d0060!2sCalle%20Isaac%20Alb%C3%A9niz%2C%2018012%20Granada%2C%20Spain!5e0!3m2!1sen!2sus!4v1712652300000!5m2!1sen!2sus" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Elite Cut Location"
              className="grayscale invert contrast-125 opacity-80"
            ></iframe>
            
            <div className="absolute bottom-6 right-6">
              <Button render={<a href="https://www.google.com/maps/dir/?api=1&destination=Calle+Isaac+Albeniz+18012+Granada" target="_blank" rel="noopener noreferrer" />} className="gold-gradient text-black font-bold shadow-xl">
                <span className="flex items-center">
                  <Navigation className="h-4 w-4 mr-2" />
                  CÓMO LLEGAR
                </span>
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="glass-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-primary" />
              DIRECCIÓN
            </h3>
            <p className="text-muted-foreground">
              Calle Isaac Albéniz, 18012<br />
              Granada, España
            </p>
          </div>

          <div className="glass-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <Clock className="h-5 w-5 mr-2 text-primary" />
              HORARIOS
            </h3>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex justify-between">
                <span>Lunes - Viernes</span>
                <span className="text-foreground font-medium">09:00 - 20:00</span>
              </li>
              <li className="flex justify-between">
                <span>Sábados</span>
                <span className="text-foreground font-medium">10:00 - 18:00</span>
              </li>
              <li className="flex justify-between">
                <span>Domingos</span>
                <span className="text-primary font-bold">CERRADO</span>
              </li>
            </ul>
          </div>

          <div className="glass-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <Phone className="h-5 w-5 mr-2 text-primary" />
              CONTACTO
            </h3>
            <div className="space-y-4">
              <a href="tel:+34958000000" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                <Phone className="h-4 w-4 mr-3" />
                +34 958 000 000
              </a>
              <a href="https://wa.me/34958000000" target="_blank" rel="noopener noreferrer" className="flex items-center text-muted-foreground hover:text-[#25D366] transition-colors">
                <MessageCircle className="h-4 w-4 mr-3" />
                WhatsApp Business
              </a>
              <a href="mailto:info@elitecut.com" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                <Mail className="h-4 w-4 mr-3" />
                info@elitecut.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
