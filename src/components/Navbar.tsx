import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scissors, Calendar, MapPin, User, Home, Menu, LogOut, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { useAuth } from '../AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);
  const { user, profile, login, logout } = useAuth();

  const navItems = [
    { name: 'Inicio', path: '/', icon: Home },
    { name: 'Servicios', path: '/services', icon: Scissors },
    { name: 'Reservar', path: '/booking', icon: Calendar },
    { name: 'Ubicación', path: '/map', icon: MapPin },
  ];

  const isActive = (path: string) => location.pathname === path;

  const isBarberOrAdmin = profile?.role === 'barber' || profile?.role === 'admin';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <Scissors className="h-8 w-8 text-primary" />
            <span className="font-serif text-2xl font-bold tracking-tighter">ELITE CUT</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive(item.path) ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {item.name}
              </Link>
            ))}
            
            {isBarberOrAdmin && (
              <Link
                to="/barber-agenda"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/barber-agenda') ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Agenda
              </Link>
            )}
            
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/profile') ? 'text-primary' : 'text-muted-foreground'}`}>
                  Perfil
                </Link>
                <Avatar className="h-8 w-8 border border-primary/20">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback>{user.displayName?.[0] || 'U'}</AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground hover:text-primary">
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            ) : (
              <Button onClick={login} variant="outline" className="border-primary text-primary hover:bg-primary/10">
                <LogIn className="h-4 w-4 mr-2" />
                INICIAR SESIÓN
              </Button>
            )}

            <Button render={<Link to="/booking" />} className="gold-gradient text-black font-bold">
              RESERVAR AHORA
            </Button>
          </div>

          {/* Mobile Nav Toggle */}
          <div className="md:hidden flex items-center space-x-4">
            {user && (
              <Avatar className="h-8 w-8 border border-primary/20">
                <AvatarImage src={user.photoURL || ''} />
                <AvatarFallback>{user.displayName?.[0] || 'U'}</AvatarFallback>
              </Avatar>
            )}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger render={<Button variant="ghost" size="icon" />}>
                <Menu className="h-6 w-6" />
              </SheetTrigger>
              <SheetContent side="right" className="bg-background border-border">
                <div className="flex flex-col space-y-6 mt-10">
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-4 text-lg font-medium ${
                        isActive(item.path) ? 'text-primary' : 'text-muted-foreground'
                      }`}
                    >
                      <item.icon className="h-6 w-6" />
                      <span>{item.name}</span>
                    </Link>
                  ))}

                  {isBarberOrAdmin && (
                    <Link
                      to="/barber-agenda"
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-4 text-lg font-medium ${
                        isActive('/barber-agenda') ? 'text-primary' : 'text-muted-foreground'
                      }`}
                    >
                      <Calendar className="h-6 w-6" />
                      <span>Agenda Barbero</span>
                    </Link>
                  )}
                  
                  {user ? (
                    <>
                      <Link
                        to="/profile"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center space-x-4 text-lg font-medium ${isActive('/profile') ? 'text-primary' : 'text-muted-foreground'}`}
                      >
                        <User className="h-6 w-6" />
                        <span>Mi Perfil</span>
                      </Link>
                      <button
                        onClick={() => { logout(); setIsOpen(false); }}
                        className="flex items-center space-x-4 text-lg font-medium text-muted-foreground hover:text-primary"
                      >
                        <LogOut className="h-6 w-6" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </>
                  ) : (
                    <Button onClick={() => { login(); setIsOpen(false); }} variant="outline" className="border-primary text-primary w-full">
                      <LogIn className="h-4 w-4 mr-2" />
                      INICIAR SESIÓN
                    </Button>
                  )}

                  <Button render={<Link to="/booking" />} onClick={() => setIsOpen(false)} className="gold-gradient text-black font-bold w-full">
                    RESERVAR AHORA
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
