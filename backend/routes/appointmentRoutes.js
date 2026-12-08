const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const STATUS_PROGRESSION = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

/**
 * Generates a unique appointment number such as MS1733645123456789.
 */
function generateAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

/**
 * POST /api/v1/appointments
 * Patient: books an appointment, calculates fee on server, checks slot clash,
 * and emits 'appointment-booked' asynchronously.
 */
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
      const date = req.normalizedDate;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable.',
        });
      }

      const existingBooking = await Appointment.findOne({
        doctorId,
        date,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existingBooking) {
        return res.status(409).json({
          success: false,
          message: 'This doctor is already booked for the selected date and time slot.',
        });
      }

      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointmentNo = generateAppointmentNo();

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId: doctor._id,
        date,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      const populated = await Appointment.findById(appointment._id).populate(
        'doctorId',
        'name specialization'
      );

      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully.',
        appointment: populated,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * GET /api/v1/appointments
 * Doctor: lists all appointments sorted newest date first for clinic queue orchestration.
 */
router.get('/', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, createdAt: -1 })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/v1/appointments/my
 * Patient: lists logged-in patient's appointments sorted newest date first.
 */
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Owner only: cancels a booked appointment (403 if not owner, 400 if not booked).
 */
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment in '${appointment.status}' status.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      'doctorId',
      'name specialization'
    );

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment: populated,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/appointments/:id/status
 * Doctor: moves appointment forward strictly one step along:
 * booked -> checked-in -> in-consultation -> completed.
 */
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const identifier = String(req.params.id || '').trim();
      const appointment =
        !mongoose.isValidObjectId(identifier) && /^MS\d+$/i.test(identifier)
          ? await Appointment.findOne({ appointmentNo: identifier.toUpperCase() })
          : await Appointment.findById(identifier);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found.',
        });
      }

      const currentIndex = STATUS_PROGRESSION.indexOf(appointment.status);
      if (currentIndex === -1 || currentIndex === STATUS_PROGRESSION.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Appointment in '${appointment.status}' status cannot be moved forward.`,
        });
      }

      const nextStatus = STATUS_PROGRESSION[currentIndex + 1];
      const requestedStatus = req.body?.status;

      if (requestedStatus !== undefined && requestedStatus !== nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${appointment.status}' to '${requestedStatus}'. Expected '${nextStatus}'.`,
        });
      }

      appointment.status = nextStatus;
      await appointment.save();

      const populated = await Appointment.findById(appointment._id)
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name specialization');

      return res.status(200).json({
        success: true,
        message: `Appointment moved to '${nextStatus}'.`,
        appointment: populated,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
