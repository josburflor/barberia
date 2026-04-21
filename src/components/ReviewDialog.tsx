import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Star } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '../AuthContext';

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  barberId: string;
  barberName: string;
  appointmentId: string;
}

const ReviewDialog: React.FC<ReviewDialogProps> = ({ isOpen, onClose, barberId, barberName, appointmentId }) => {
  const { user } = useAuth();
  const [rating, setRating] = React.useState(0);
  const [hover, setHover] = React.useState(0);
  const [comment, setComment] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async () => {
    if (!user || rating === 0) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        barberId,
        customerUid: user.uid,
        customerName: user.displayName || 'Anónimo',
        rating,
        comment,
        appointmentId,
        createdAt: Timestamp.now()
      });
      onClose();
      setRating(0);
      setComment('');
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Hubo un error al enviar tu reseña.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-background border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif font-bold">Calificar a {barberName}</DialogTitle>
          <DialogDescription>
            Cuéntanos tu experiencia. Tu opinión ayuda a otros clientes y a nuestros barberos a mejorar.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-6 flex flex-col items-center space-y-6">
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="focus:outline-none transition-transform hover:scale-110"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
              >
                <Star
                  className={`h-10 w-10 ${
                    star <= (hover || rating)
                      ? 'fill-primary text-primary'
                      : 'text-muted-foreground'
                  }`}
                />
              </button>
            ))}
          </div>
          
          <div className="w-full space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Comentario (opcional)</label>
            <Textarea
              placeholder="¿Qué te pareció el servicio?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[100px] bg-secondary/50 border-border focus:border-primary"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || rating === 0}
            className="gold-gradient text-black font-bold"
          >
            {isSubmitting ? 'Enviando...' : 'Enviar Reseña'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewDialog;
