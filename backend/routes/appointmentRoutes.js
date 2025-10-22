const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  getAgentAppointments,
  getClientAppointments
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createAppointment);
router.get('/', getMyAppointments);
router.get('/agent', getAgentAppointments);
router.get('/client', getClientAppointments);
router.get('/:id', getAppointmentById);
router.put('/:id', updateAppointment);
router.put('/:id/cancel', cancelAppointment);

module.exports = router;