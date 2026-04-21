import React from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Clock, User, Scissors, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';

const BarberDashboard = () => {
  const { user, profile } = useAuth();
  const [appointments, setAppointments] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!profile) return;

    let q;
    if (profile.role === 'admin' && !profile.barberId) {
      // Admin sees everything
      q = query(
        collection(db, 'appointments'),
        orderBy('date', 'asc'),
        orderBy('time', 'asc')
      );
    } else if (profile.barberId) {
      // Barber sees only their own
      q = query(
        collection(db, 'appointments'),
        where('barberId', '==', profile.barberId),
        orderBy('date', 'asc'),
        orderBy('time', 'asc')
      );
    } else {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appointmentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: (doc.data().date as Timestamp).toDate()
      }));
      setAppointments(appointmentsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile?.barberId]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status });
      toast.success(`Cita ${status === 'confirmed' ? 'confirmada' : 'cancelada'}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Error al actualizar el estado");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (profile?.role !== 'barber' && profile?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Acceso Denegado</h2>
          <p className="text-muted-foreground">Esta sección es solo para barberos autorizados.</p>
        </Card>
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayAppointments = appointments.filter(app => {
    const appDate = new Date(app.date);
    appDate.setHours(0, 0, 0, 0);
    return appDate.getTime() === today.getTime();
  });

  const upcomingAppointments = appointments.filter(app => {
    const appDate = new Date(app.date);
    appDate.setHours(0, 0, 0, 0);
    return appDate.getTime() > today.getTime();
  });

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto min-h-screen">
      <header className="mb-12">
        <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4 tracking-tighter">AGENDA DEL BARBERO</h1>
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="text-primary border-primary px-4 py-1">
            {profile?.displayName || 'Barbero'}
          </Badge>
          <span className="text-muted-foreground text-sm">
            {format(new Date(), "EEEE d 'de' MMMM, yyyy", { locale: es })}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Summary */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Clock className="h-6 w-6 mr-2 text-primary" />
              CITAS DE HOY
            </h2>
            
            {todayAppointments.length === 0 ? (
              <Card className="bg-secondary/20 border-dashed border-2">
                <CardContent className="p-12 text-center">
                  <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground italic">No hay citas programadas para hoy.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {todayAppointments.map((app) => (
                  <AppointmentCard key={app.id} app={app} onUpdate={updateStatus} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <CalendarIcon className="h-6 w-6 mr-2 text-primary" />
              PRÓXIMAS CITAS
            </h2>
            
            {upcomingAppointments.length === 0 ? (
              <p className="text-muted-foreground italic">No hay citas futuras.</p>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((app) => (
                  <AppointmentCard key={app.id} app={app} onUpdate={updateStatus} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          <Card className="gold-gradient text-black">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest font-bold">Resumen Diario</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif font-bold mb-2">{todayAppointments.length}</div>
              <p className="text-sm font-medium opacity-80">Citas para el día de hoy</p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest font-bold">Estado de Citas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Confirmadas</span>
                <span className="font-bold">{appointments.filter(a => a.status === 'confirmed').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Pendientes</span>
                <span className="font-bold">{appointments.filter(a => a.status === 'pending').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Canceladas</span>
                <span className="font-bold">{appointments.filter(a => a.status === 'cancelled').length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

interface AppointmentCardProps {
  app: any;
  onUpdate: (id: string, status: string) => Promise<void>;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ app, onUpdate }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="group"
    >
      <Card className="glass-card hover:border-primary/50 transition-all duration-300 overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="p-6 flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{app.customerName || 'Cliente'}</h3>
                  <p className="text-xs text-muted-foreground">{app.customerEmail || 'Sin email'}</p>
                </div>
              </div>
              <Badge 
                variant={app.status === 'confirmed' ? 'default' : app.status === 'cancelled' ? 'destructive' : 'outline'}
                className="uppercase text-[10px] tracking-widest"
              >
                {app.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Scissors className="h-4 w-4 mr-2 text-primary" />
                {app.serviceName || 'Servicio'}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <CalendarIcon className="h-4 w-4 mr-2 text-primary" />
                {format(app.date, "d 'de' MMM", { locale: es })}
              </div>
              <div className="flex items-center text-sm font-bold text-foreground">
                <Clock className="h-4 w-4 mr-2 text-primary" />
                {app.time}
              </div>
            </div>
          </div>

          <div className="bg-secondary/30 p-4 flex md:flex-col justify-center gap-2 border-t md:border-t-0 md:border-l border-border">
            {app.status === 'pending' && (
              <>
                <Button 
                  size="sm" 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => onUpdate(app.id, 'confirmed')}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirmar
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => onUpdate(app.id, 'cancelled')}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </>
            )}
            {app.status === 'confirmed' && (
              <Button 
                size="sm" 
                variant="outline"
                className="border-destructive text-destructive hover:bg-destructive/10"
                onClick={() => onUpdate(app.id, 'cancelled')}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            )}
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Detalles
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default BarberDashboard;
