import React from 'react';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Link } from 'react-router-dom';
import { Scissors, Star, Clock, ShieldCheck } from 'lucide-react';
import { BARBERS, SERVICES } from '../constants';
import { Card, CardContent } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import ReviewsSection from '../components/ReviewsSection';

const Home = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop" 
            alt="Barber Shop Hero" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <h2 className="text-primary font-medium tracking-[0.3em] uppercase mb-4">Estilo & Tradición</h2>
            <h1 className="text-4xl md:text-8xl font-serif font-bold mb-8 leading-tight">
              MÁS QUE UN CORTE, <br /> UNA <span className="text-primary italic">EXPERIENCIA</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl mb-10 max-w-2xl mx-auto">
              En Elite Cut, perfeccionamos el arte de la barbería clásica con un toque moderno. 
              Reserva tu cita hoy y descubre la diferencia.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto">
              <Button render={<Link to="/booking" />} size="lg" className="gold-gradient text-black font-bold h-14 px-10 text-lg w-full sm:w-auto">
                RESERVAR CITA
              </Button>
              <Button render={<Link to="/services" />} variant="outline" size="lg" className="h-14 px-10 text-lg border-primary text-primary hover:bg-primary/10 w-full sm:w-auto">
                VER SERVICIOS
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { icon: Scissors, title: 'Expertos Barberos', desc: 'Profesionales con años de experiencia en técnicas clásicas y modernas.' },
            { icon: Clock, title: 'Sin Esperas', desc: 'Sistema de reservas optimizado para respetar tu tiempo al máximo.' },
            { icon: ShieldCheck, title: 'Calidad Premium', desc: 'Utilizamos solo los mejores productos del mercado para tu cuidado.' }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Barbers */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">NUESTROS MAESTROS</h2>
            <div className="w-24 h-1 bg-primary mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {BARBERS.map((barber, i) => (
              <motion.div
                key={barber.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="glass-card overflow-hidden group hover:border-primary/50 transition-all duration-500">
                  <div className="relative h-80 overflow-hidden">
                    <img 
                      src={barber.avatar} 
                      alt={barber.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                      <div className="flex gap-2">
                        {barber.specialties.map(s => (
                          <span key={s} className="text-[10px] uppercase tracking-widest bg-primary text-black px-2 py-1 font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-6 text-center">
                    <h3 className="text-xl font-bold mb-1">{barber.name}</h3>
                    <p className="text-primary text-sm uppercase tracking-widest mb-4">{barber.role}</p>
                    <div className="flex justify-center items-center space-x-1">
                      <Star className="h-4 w-4 fill-primary text-primary" />
                      <span className="text-sm font-medium">{barber.rating}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <ReviewsSection />
    </div>
  );
};

export default Home;
