const appointmentEvents = require('../events/appointmentEvents');

/**
 * Registers the SMS reminder listener on the shared AppointmentEmitter.
 * Simulates a 2-second asynchronous SMS dispatch without blocking the HTTP response.
 */
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate =
      date instanceof Date
        ? date.toISOString().split('T')[0]
        : String(date || '');

    console.log(
      `[REMINDER] start ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${formattedDate} ${timeSlot}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done  ${new Date().toISOString()} | ${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error('[REMINDER] error:', err.message);
  }
});
