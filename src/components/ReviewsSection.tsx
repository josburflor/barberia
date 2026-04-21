import React from 'react';
import { motion } from 'motion/react';
import { Star, Quote } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Avatar, AvatarFallback } from './ui/avatar';
import { BARBERS } from '../constants';

const ReviewsSection = () => {
  const [reviews, setReviews] = React.useState([]);

  React.useEffect(() => {
    const q = query(
      collection(db, 'reviews'),
      orderBy('createdAt', 'desc'),
      limit(6)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReviews(reviewsData);
    });

    return () => unsubscribe();
  }, []);

  if (reviews.length === 0) return null;

  const getBarberName = (id) => BARBERS.find(b => b.id === id)?.name || 'Barbero';

  return (
    <section className="py-24 bg-secondary/20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">LO QUE DICEN NUESTROS CLIENTES</h2>
          <div className="w-24 h-1 bg-primary mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 relative overflow-hidden group"
            >
              <Quote className="absolute -top-2 -right-2 h-16 w-16 text-primary/5 group-hover:text-primary/10 transition-colors" />
              
              <div className="flex items-center space-x-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < review.rating ? 'fill-primary text-primary' : 'text-muted-foreground'
                    }`}
                  />
                ))}
              </div>

              <p className="text-muted-foreground mb-6 italic">"{review.comment || 'Excelente servicio, muy profesional.'}"</p>

              <div className="flex items-center space-x-4">
                <Avatar className="h-10 w-10 border border-primary/20">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {review.customerName?.[0] || 'C'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-sm">{review.customerName}</p>
                  <p className="text-xs text-muted-foreground">Calificó a <span className="text-primary">{getBarberName(review.barberId)}</span></p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
