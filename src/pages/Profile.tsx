import React from 'react';
import { motion } from 'motion/react';
import { SERVICES, BARBERS } from '../constants';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Calendar, Clock, Scissors, User, Trash2, LogIn } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/error-handler';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Edit2, Save, X as CloseIcon, Phone as PhoneIcon, Star } from 'lucide-react';
import ReviewDialog from '../components/ReviewDialog';

const Profile = () => {
  const { user, login } = useAuth();
  const [appointments, setAppointments] = React.useState([]);
  const [userProfile, setUserProfile] = React.useState(null);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editForm, setEditForm] = React.useState({
    displayName: '',
    phone: '',
    emailNotifications: true,
    smsNotifications: false
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = React.useState(false);
  const [selectedAppForReview, setSelectedAppForReview] = React.useState(null);

  React.useEffect(() => {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    const unsubscribeUser = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setUserProfile(data);
        setEditForm({
          displayName: data.displayName || '',
          phone: data.phone || '',
          emailNotifications: data.emailNotifications !== undefined ? data.emailNotifications : true,
          smsNotifications: data.smsNotifications !== undefined ? data.smsNotifications : false
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    const q = query(
      collection(db, 'appointments'),
      where('customerUid', '==', user.uid),
      orderBy('date', 'asc')
    );

    const unsubscribeAppointments = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate()
      }));
      setAppointments(apps);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'appointments');
    });

    return () => {
      unsubscribeUser();
      unsubscribeAppointments();
    };
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: editForm.displayName,
        phone: editForm.phone,
        emailNotifications: editForm.emailNotifications,
        smsNotifications: editForm.smsNotifications
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Error al actualizar el perfil.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePreference = async (key: 'emailNotifications' | 'smsNotifications', value: boolean) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        [key]: value
      });
    } catch (error) {
      console.error(`Error updating ${key}:`, error);
    }
  };

  const cancelAppointment = async (id) => {
    try {
      await updateDoc(doc(db, 'appointments', id), {
        status: 'cancelled'
      });
    } catch (error) {
      console.error("Error cancelling appointment:", error);
    }
  };

  const deleteAppointment = async (id) => {
    try {
      await deleteDoc(doc(db, 'appointments', id));
    } catch (error) {
      console.error("Error deleting appointment:", error);
    }
  };

  const getService = (id) => SERVICES.find(s => s.id === id);
  const getBarber = (id) => BARBERS.find(b => b.id === id);

  const openReviewDialog = (app) => {
    setSelectedAppForReview(app);
    setReviewDialogOpen(true);
  };

  if (!user) {
    return (
      <div className="py-20 px-4 max-w-5xl mx-auto text-center">
        <div className="glass-card p-12">
          <User className="h-16 w-16 text-primary mx-auto mb-6" />
          <h1 className="text-3xl font-serif font-bold mb-4">INICIA SESIÓN</h1>
          <p className="text-muted-foreground mb-8">Debes iniciar sesión para ver tu perfil y gestionar tus citas.</p>
          <Button onClick={login} className="gold-gradient text-black font-bold px-10 h-12">
            <LogIn className="h-4 w-4 mr-2" /> INICIAR SESIÓN
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-20 px-4 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold mb-2">MI PERFIL</h1>
          <p className="text-muted-foreground">Gestiona tus citas y preferencias.</p>
        </div>
        <div className="glass-card px-6 py-4 flex items-center space-x-4 min-w-[300px]">
          <Avatar className="h-16 w-16 border-2 border-primary/20">
            <AvatarImage src={user.photoURL || ''} />
            <AvatarFallback>{user.displayName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-3">
                <Input 
                  value={editForm.displayName} 
                  onChange={(e) => setEditForm({...editForm, displayName: e.target.value})}
                  placeholder="Nombre completo"
                  className="h-8 text-sm"
                />
                <div className="relative">
                  <PhoneIcon className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    value={editForm.phone} 
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    placeholder="Teléfono"
                    className="h-8 text-sm pl-8"
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveProfile} disabled={isSaving} className="gold-gradient text-black h-7 px-3 text-xs">
                    <Save className="h-3 w-3 mr-1" /> {isSaving ? 'Guardando...' : 'Guardar'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)} className="h-7 px-3 text-xs">
                    <CloseIcon className="h-3 w-3 mr-1" /> Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-xl">{userProfile?.displayName || user.displayName}</p>
                  <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} className="h-8 w-8 text-primary">
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                {userProfile?.phone && (
                  <p className="text-sm text-primary flex items-center mt-1">
                    <PhoneIcon className="h-3 w-3 mr-1" /> {userProfile.phone}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <h2 className="text-2xl font-bold flex items-center">
          <Calendar className="mr-2 text-primary" /> Próximas Citas
        </h2>

        {appointments.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <p className="text-muted-foreground mb-6 text-lg">No tienes citas programadas actualmente.</p>
            <Button render={<Link to="/booking" />} className="gold-gradient text-black font-bold">
              RESERVAR MI PRIMERA CITA
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {appointments.map((app) => {
              const service = getService(app.serviceId);
              const barber = getBarber(app.barberId);
              return (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card overflow-hidden"
                >
                  <div className="p-6 flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                      <div className="bg-primary/10 p-4 rounded-xl text-center min-w-[100px]">
                        <p className="text-xs uppercase text-primary font-bold mb-1">
                          {format(new Date(app.date), 'MMM', { locale: es })}
                        </p>
                        <p className="text-3xl font-serif font-bold text-primary">
                          {format(new Date(app.date), 'dd')}
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold">{service?.name}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1 text-primary" /> {app.time}
                          </span>
                          <span className="flex items-center">
                            <User className="h-4 w-4 mr-1 text-primary" /> {barber?.name}
                          </span>
                          <Badge 
                            variant="secondary" 
                            className={
                              app.status === 'confirmed' 
                                ? "bg-green-500/10 text-green-500 border-green-500/20" 
                                : "bg-destructive/10 text-destructive border-destructive/20"
                            }
                          >
                            {app.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {app.status === 'confirmed' && (
                        <>
                          {new Date(app.date) < new Date() && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="border-primary text-primary hover:bg-primary/10"
                              onClick={() => openReviewDialog(app)}
                            >
                              <Star className="h-4 w-4 mr-2 fill-primary" /> Calificar
                            </Button>
                          )}
                          <Button variant="outline" size="sm" className="border-border hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => cancelAppointment(app.id)}>
                            <Trash2 className="h-4 w-4 mr-2" /> Cancelar
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => deleteAppointment(app.id)}>
                        Eliminar
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {selectedAppForReview && (
        <ReviewDialog
          isOpen={reviewDialogOpen}
          onClose={() => setReviewDialogOpen(false)}
          barberId={selectedAppForReview.barberId}
          barberName={getBarber(selectedAppForReview.barberId)?.name || 'Barbero'}
          appointmentId={selectedAppForReview.id}
        />
      )}

      <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-8">
          <h3 className="text-xl font-bold mb-4">Preferencias</h3>
          <p className="text-muted-foreground text-sm mb-6">
            Personaliza tu experiencia para que podamos brindarte el mejor servicio.
          </p>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <Label htmlFor="email-notif" className="flex flex-col space-y-1 cursor-pointer">
                <span className="font-medium">Notificaciones por Email</span>
                <span className="text-xs text-muted-foreground font-normal">Recibe confirmaciones y recordatorios por correo.</span>
              </Label>
              <Switch 
                id="email-notif" 
                checked={userProfile?.emailNotifications !== false} 
                onCheckedChange={(checked) => handleTogglePreference('emailNotifications', checked)}
              />
            </div>
            <div className="flex justify-between items-center">
              <Label htmlFor="sms-notif" className="flex flex-col space-y-1 cursor-pointer">
                <span className="font-medium">Recordatorios SMS</span>
                <span className="text-xs text-muted-foreground font-normal">Recibe alertas en tu móvil 1 hora antes de tu cita.</span>
              </Label>
              <Switch 
                id="sms-notif" 
                checked={!!userProfile?.smsNotifications} 
                onCheckedChange={(checked) => handleTogglePreference('smsNotifications', checked)}
              />
            </div>
          </div>
        </div>

        <div className="glass-card p-8 bg-primary/5 border-primary/20">
          <h3 className="text-xl font-bold mb-4 text-primary">Elite Rewards</h3>
          <p className="text-muted-foreground text-sm mb-6">
            ¡Tienes {userProfile?.points || 0} puntos! {userProfile?.points < 300 ? `Te faltan ${300 - (userProfile?.points || 0)} puntos para tu próximo corte gratis.` : '¡Tienes un corte gratis disponible!'}
          </p>
          <div className="w-full bg-muted h-2 rounded-full mb-4">
            <div 
              className="bg-primary h-full rounded-full transition-all duration-1000" 
              style={{ width: `${Math.min(100, ((userProfile?.points || 0) / 300) * 100)}%` }} 
            />
          </div>
          <p className="text-xs text-right text-primary font-bold">
            {Math.round(Math.min(100, ((userProfile?.points || 0) / 300) * 100))}% COMPLETADO
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
