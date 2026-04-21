import React from 'react';
import { motion } from 'motion/react';
import { SERVICES } from '../constants';
import { Button } from '../components/ui/button';
import { Link } from 'react-router-dom';
import { Scissors, Clock, DollarSign } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const Services = () => {
  const categories = [
    { id: 'all', name: 'Todos' },
    { id: 'haircut', name: 'Cortes' },
    { id: 'beard', name: 'Barba' },
    { id: 'combo', name: 'Combos' },
  ];

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4">NUESTROS SERVICIOS</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Ofrecemos una amplia gama de servicios de barbería premium diseñados para que luzcas y te sientas en tu mejor versión.
        </p>
      </motion.div>

      <Tabs defaultValue="all" className="w-full">
        <div className="flex justify-center mb-12">
          <TabsList className="bg-secondary p-1 border border-border">
            {categories.map(cat => (
              <TabsTrigger 
                key={cat.id} 
                value={cat.id}
                className="data-[state=active]:bg-primary data-[state=active]:text-black px-6 py-2"
              >
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {categories.map(cat => (
          <TabsContent key={cat.id} value={cat.id} className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SERVICES.filter(s => cat.id === 'all' || s.category === cat.id).map((service, i) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-8 flex justify-between items-center group hover:border-primary/50 transition-all"
                >
                  <div className="flex-1 pr-6">
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{service.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{service.description}</p>
                    <div className="flex items-center space-x-4 text-xs uppercase tracking-widest text-muted-foreground">
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1 text-primary" />
                        {service.duration} MIN
                      </span>
                      <span className="flex items-center">
                        <DollarSign className="h-3 w-3 mr-1 text-primary" />
                        {service.price} USD
                      </span>
                    </div>
                  </div>
                  <Button render={<Link to={`/booking?service=${service.id}`} />} className="gold-gradient text-black font-bold">
                    RESERVAR
                  </Button>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <div className="mt-24 glass-card p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Scissors className="h-32 w-32" />
        </div>
        <h2 className="text-3xl font-serif font-bold mb-6">¿NO ESTÁS SEGURO DE QUÉ ELEGIR?</h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          Nuestros maestros barberos pueden asesorarte sobre el mejor estilo para tu tipo de rostro y cabello. 
          Ven a visitarnos o llámanos para una consulta gratuita.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button render={<Link to="/map" />} className="gold-gradient text-black font-bold px-8">
            VER UBICACIÓN
          </Button>
          <Button render={<a href="tel:+34958000000" />} variant="outline" className="border-primary text-primary hover:bg-primary/10 px-8">
            LLAMAR AHORA
          </Button>
          <Button render={<a href="https://wa.me/34958000000" target="_blank" rel="noopener noreferrer" />} className="bg-[#25D366] hover:bg-[#128C7E] text-white font-bold px-8">
            WHATSAPP
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Services;
