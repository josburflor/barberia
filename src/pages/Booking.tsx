import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { SERVICES, BARBERS } from '../constants';
import { Button } from '../components/ui/button';
import { Calendar } from '../components/ui/calendar';
import { Card, CardContent } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Scissors, User, Calendar as CalendarIcon, Clock, CheckCircle2, ChevronRight, ChevronLeft, LogIn } from 'lucide-react';
import { format, addDays, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuth } from '../AuthContext';
import { db } from '../firebase';
import { collection, addDoc, Timestamp, doc, getDoc, updateDoc, query, where, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/error-handler';
import { startOfDay, endOfDay } from 'date-fns';
import { toast } from 'sonner';
import { sendAppointmentEmail, getGoogleCalendarLink } from '../lib/notifications';

const Booking = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const initialServiceId = searchParams.get('service');

  const [step, setStep] = React.useState(1);
  const [selectedService, setSelectedService] = React.useState(
    SERVICES.find(s => s.id === initialServiceId) || null
  );
  const [selectedBarber, setSelectedBarber] = React.useState(null);
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [selectedTime, setSelectedTime] = React.useState(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [bookedSlots, setBookedSlots] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (!selectedDate || !selectedBarber) return;

    const start = startOfDay(selectedDate);
    const end = endOfDay(selectedDate);

    const q = query(
      collection(db, 'appointments'),
      where('barberId', '==', selectedBarber.id),
      where('date', '>=', Timestamp.fromDate(start)),
      where('date', '<=', Timestamp.fromDate(end)),
      where('status', '==', 'confirmed')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const booked = snapshot.docs.map(doc => doc.data().time);
      setBookedSlots(booked);
      
      // Clear selected time if it becomes booked
      if (selectedTime && booked.includes(selectedTime)) {
        setSelectedTime(null);
      }
    }, (error) => {
      console.error("Error fetching availability:", error);
    });

    return () => unsubscribe();
  }, [selectedDate, selectedBarber]);

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
  ];

  const handleConfirm = async () => {
    if (!user) {
      login();
      return;
    }

    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) {
      alert("Por favor completa todos los pasos de la reserva.");
      return;
    }

    setIsSubmitting(true);
    try {
      const appointmentData = {
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        barberId: selectedBarber.id,
        barberName: selectedBarber.name,
        date: Timestamp.fromDate(selectedDate),
        time: selectedTime,
        customerUid: user.uid,
        customerName: user.displayName || 'Cliente',
        customerEmail: user.email || '',
        status: 'confirmed',
        createdAt: Timestamp.now()
      };

      try {
        await addDoc(collection(db, 'appointments'), appointmentData);
        
        // Trigger simulated email
        await sendAppointmentEmail({
          customerName: user.displayName || 'Cliente',
          customerEmail: user.email || '',
          serviceName: selectedService.name,
          barberName: selectedBarber.name,
          date: selectedDate,
          time: selectedTime
        });

        toast.success("¡Cita agendada con éxito!");
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'appointments');
      }
      
      // Increment points
      const userRef = doc(db, 'users', user.uid);
      try {
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const currentPoints = userDoc.data().points || 0;
          await updateDoc(userRef, {
            points: currentPoints + 50
          });
        }
      } catch (error) {
        // We don't want to fail the whole booking if points update fails, but we log it
        console.error("Error updating points:", error);
      }

      setStep(5); // Success step
    } catch (error) {
      console.error("Error saving appointment:", error);
      // The error might be the JSON string from handleFirestoreError
      let errorMessage = "Hubo un error al guardar tu cita. Por favor intenta de nuevo.";
      try {
        const parsedError = JSON.parse(error.message);
        if (parsedError.error.includes('permission-denied')) {
          errorMessage = "No tienes permiso para realizar esta acción. Por favor verifica tu cuenta.";
        }
      } catch (e) {
        // Not a JSON error
      }
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Scissors className="mr-2 text-primary" /> Selecciona un Servicio
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {SERVICES.map(service => (
                <div 
                  key={service.id}
                  onClick={() => { setSelectedService(service); nextStep(); }}
                  className={`glass-card p-6 cursor-pointer transition-all hover:border-primary/50 flex justify-between items-center ${
                    selectedService?.id === service.id ? 'border-primary bg-primary/5' : ''
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-lg">{service.name}</h3>
                    <p className="text-muted-foreground text-sm">{service.duration} min • ${service.price}</p>
                  </div>
                  <ChevronRight className="text-muted-foreground" />
                </div>
              ))}
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <User className="mr-2 text-primary" /> Elige tu Barbero
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BARBERS.map(barber => (
                <div 
                  key={barber.id}
                  onClick={() => { setSelectedBarber(barber); nextStep(); }}
                  className={`glass-card p-6 cursor-pointer transition-all hover:border-primary/50 flex flex-col items-center text-center ${
                    selectedBarber?.id === barber.id ? 'border-primary bg-primary/5' : ''
                  }`}
                >
                  <Avatar className="h-20 w-20 mb-4 border-2 border-primary/20">
                    <AvatarImage src={barber.avatar} />
                    <AvatarFallback>{barber.name[0]}</AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold">{barber.name}</h3>
                  <p className="text-primary text-xs uppercase tracking-widest mb-2">{barber.role}</p>
                  <Badge variant="outline" className="text-[10px]">{barber.rating} ★</Badge>
                </div>
              ))}
            </div>
            <Button variant="ghost" onClick={prevStep} className="mt-8">
              <ChevronLeft className="mr-2 h-4 w-4" /> Volver
            </Button>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <CalendarIcon className="mr-2 text-primary" /> Fecha y Hora
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-card p-4">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md"
                  disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
                  locale={es}
                />
              </div>
              <div className="space-y-4">
                <h3 className="font-medium text-muted-foreground uppercase tracking-widest text-xs">Horarios Disponibles</h3>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map(time => {
                    const isBooked = bookedSlots.includes(time);
                    return (
                      <Button
                        key={time}
                        variant={selectedTime === time ? 'default' : 'outline'}
                        className={`
                          ${selectedTime === time ? 'gold-gradient text-black' : 'border-border'}
                          ${isBooked ? 'bg-destructive/20 text-destructive border-destructive/30 cursor-not-allowed hover:bg-destructive/20 hover:text-destructive' : ''}
                        `}
                        onClick={() => !isBooked && setSelectedTime(time)}
                        disabled={isBooked}
                      >
                        {time}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-10">
              <Button variant="ghost" onClick={prevStep}>
                <ChevronLeft className="mr-2 h-4 w-4" /> Volver
              </Button>
              <Button 
                disabled={!selectedDate || !selectedTime} 
                onClick={nextStep}
                className="gold-gradient text-black font-bold px-8"
              >
                Resumen <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <h2 className="text-2xl font-bold mb-6 text-center">Resumen de tu Cita</h2>
            <div className="glass-card p-8 space-y-6 max-w-md mx-auto">
              <div className="flex justify-between items-center border-b border-border pb-4">
                <span className="text-muted-foreground">Servicio</span>
                <span className="font-bold">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between items-center border-b border-border pb-4">
                <span className="text-muted-foreground">Barbero</span>
                <span className="font-bold">{selectedBarber?.name}</span>
              </div>
              <div className="flex justify-between items-center border-b border-border pb-4">
                <span className="text-muted-foreground">Fecha</span>
                <span className="font-bold">{format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}</span>
              </div>
              <div className="flex justify-between items-center border-b border-border pb-4">
                <span className="text-muted-foreground">Hora</span>
                <span className="font-bold">{selectedTime}</span>
              </div>
              <div className="flex justify-between items-center pt-4">
                <span className="text-xl font-serif font-bold">Total</span>
                <span className="text-2xl font-bold text-primary">${selectedService?.price}</span>
              </div>
            </div>
            <div className="flex flex-col space-y-4 mt-10 max-w-md mx-auto">
              <Button 
                onClick={handleConfirm} 
                disabled={isSubmitting}
                className="gold-gradient text-black font-bold h-14 text-lg"
              >
                {isSubmitting ? 'PROCESANDO...' : 'CONFIRMAR RESERVA'}
              </Button>
              <Button variant="ghost" onClick={prevStep} disabled={isSubmitting}>
                Modificar Datos
              </Button>
            </div>
          </motion.div>
        );
      case 5:
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/20 mb-8">
              <CheckCircle2 className="h-12 w-12 text-primary" />
            </div>
            <h2 className="text-4xl font-serif font-bold mb-4">¡RESERVA EXITOSA!</h2>
            <p className="text-muted-foreground mb-10 max-w-md mx-auto">
              Tu cita ha sido confirmada. Te hemos enviado un correo con los detalles. 
              ¡Te esperamos en Elite Cut!
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button 
                render={<a href={getGoogleCalendarLink({
                  customerName: user?.displayName || 'Cliente',
                  customerEmail: user?.email || '',
                  serviceName: selectedService?.name || '',
                  barberName: selectedBarber?.name || '',
                  date: selectedDate,
                  time: selectedTime || ''
                })} target="_blank" rel="noopener noreferrer" />}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 px-10"
              >
                AÑADIR AL CALENDARIO
              </Button>
              <Button render={<Link to="/profile" />} className="gold-gradient text-black font-bold px-10">
                MIS CITAS
              </Button>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="py-20 px-4 max-w-4xl mx-auto min-h-[70vh]">
      {step < 5 && (
        <div className="flex justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-muted -z-10" />
          {[1, 2, 3, 4].map(s => (
            <div 
              key={s}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                step >= s ? 'bg-primary text-black scale-110 shadow-lg shadow-primary/20' : 'bg-muted text-muted-foreground'
              }`}
            >
              {s}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <div key={step}>
          {renderStep()}
        </div>
      </AnimatePresence>
    </div>
  );
};

export default Booking;
