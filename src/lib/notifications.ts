import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AppointmentDetails {
  customerName: string;
  customerEmail: string;
  serviceName: string;
  barberName: string;
  date: Date;
  time: string;
}

/**
 * Simulates sending an email notification.
 * In a real application, this would call a backend API (e.g., Node.js with Resend/SendGrid)
 * or a Firebase Cloud Function.
 */
export const sendAppointmentEmail = async (details: AppointmentDetails) => {
  const formattedDate = format(details.date, "EEEE d 'de' MMMM", { locale: es });
  
  console.log(`
    --- SIMULATED EMAIL SENT ---
    To: ${details.customerEmail}
    Subject: Confirmación de tu cita en Elite Cut
    
    Hola ${details.customerName},
    
    Tu cita ha sido agendada con éxito:
    - Servicio: ${details.serviceName}
    - Barbero: ${details.barberName}
    - Fecha: ${formattedDate}
    - Hora: ${details.time}
    
    ¡Te esperamos!
    ---------------------------
  `);

  // Recommendation: Use a service like Resend (https://resend.com)
  // Example implementation:
  /*
  const response = await fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: details.customerEmail,
      subject: 'Confirmación de Cita - Elite Cut',
      html: `<h1>Hola ${details.customerName}</h1>...`
    })
  });
  */
  
  return true;
};

/**
 * Generates a Google Calendar link for the appointment.
 */
export const getGoogleCalendarLink = (details: AppointmentDetails) => {
  const [hours, minutes] = details.time.split(':').map(Number);
  const startDate = new Date(details.date);
  startDate.setHours(hours, minutes, 0);
  
  const endDate = new Date(startDate);
  endDate.setHours(startDate.getHours() + 1); // Assume 1 hour duration if not specified

  const formatForGoogle = (date: Date) => date.toISOString().replace(/-|:|\.\d+/g, '');
  
  const title = encodeURIComponent(`Cita en Elite Cut: ${details.serviceName}`);
  const dates = `${formatForGoogle(startDate)}/${formatForGoogle(endDate)}`;
  const detailsText = encodeURIComponent(`Cita con ${details.barberName} para ${details.serviceName}.`);
  const location = encodeURIComponent('Calle Isaac Albéniz, 18012 Granada, España');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${detailsText}&location=${location}`;
};
