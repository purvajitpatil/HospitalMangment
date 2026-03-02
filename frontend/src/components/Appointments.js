import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Badge, Alert, Spinner, ListGroup } from 'react-bootstrap';
import apiService from '../services/apiService';

const Appointments = ({ user }) => {
  const [appointments, setAppointments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    appointmentDateTime: '',
    reason: '',
    status: 'SCHEDULED',
    urgency: 'normal',
    notes: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // AI Suggestion state
  const [suggestions, setSuggestions] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [suggestError, setSuggestError] = useState('');
  const [showSuggestModal, setShowSuggestModal] = useState(false);

  useEffect(() => { fetchAppointments(); }, []);

  const fetchAppointments = async () => {
    try {
      const response = await apiService.getAppointments();
      setAppointments(response.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to fetch appointments');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        patientId: formData.patientId ? parseInt(formData.patientId) : undefined,
        doctorId: formData.doctorId ? parseInt(formData.doctorId) : undefined,
        appointmentDateTime: formData.appointmentDateTime,
        reason: formData.reason,
        status: formData.status,
        notes: formData.notes,
      };
      if (editingAppointment) {
        await apiService.updateAppointment(editingAppointment.id, payload);
      } else {
        await apiService.createAppointment(payload);
      }
      setShowModal(false);
      setEditingAppointment(null);
      resetForm();
      fetchAppointments();
    } catch (error) {
      console.error('Error saving appointment:', error);
      setError('Failed to save appointment');
    }
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      patientId: appointment.patientId || '',
      doctorId: appointment.doctorId || '',
      appointmentDateTime: appointment.appointmentDateTime ? appointment.appointmentDateTime.slice(0, 16) : '',
      reason: appointment.reason || '',
      status: appointment.status || 'SCHEDULED',
      urgency: 'normal',
      notes: appointment.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (appointmentId) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await apiService.deleteAppointment(appointmentId);
        fetchAppointments();
      } catch (error) {
        console.error('Error deleting appointment:', error);
        setError('Failed to delete appointment');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      appointmentDateTime: '',
      reason: '',
      status: 'SCHEDULED',
      urgency: 'normal',
      notes: '',
    });
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'SCHEDULED': return 'primary';
      case 'COMPLETED': return 'success';
      case 'CANCELLED': return 'danger';
      case 'NO_SHOW': return 'warning';
      default: return 'secondary';
    }
  };

  const handleAISuggest = async () => {
    setSuggestLoading(true);
    setSuggestError('');
    setSuggestions([]);
    let specialization = '';
    switch (formData.doctorId) {
      case '1': specialization = 'Cardiology'; break;
      case '2': specialization = 'Neurology'; break;
      case '3': specialization = 'Pediatrics'; break;
      default: specialization = '';
    }
    try {
      const payload = {
        patient_id: formData.patientId ? parseInt(formData.patientId) : undefined,
        preferred_specialization: specialization,
        urgency: formData.urgency || 'normal',
        preferred_time: ''
      };
      const response = await apiService.getSuggestedAppointments(payload);
      setSuggestions(response.data.suggestions || []);
      setShowSuggestModal(true);
    } catch (err) {
      setSuggestError('Failed to get AI suggestions. Please try again later.');
    }
    setSuggestLoading(false);
  };

  const handlePickSuggestion = (sugg) => {
    setFormData(prev => ({
      ...prev,
      doctorId: String(sugg.doctor_id),
      appointmentDateTime: sugg.appointment_datetime
    }));
    setShowSuggestModal(false);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Appointments</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          Book New Appointment
        </Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card>
        <Card.Body>
          <Table striped hover responsive>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(appointment => (
                <tr key={appointment.id}>
                  <td>{appointment.patientName}</td>
                  <td>{appointment.doctorName}</td>
                  <td>{appointment.appointmentDateTime ? new Date(appointment.appointmentDateTime).toLocaleString() : ''}</td>
                  <td>{appointment.reason}</td>
                  <td>
                    <Badge bg={getStatusBadgeVariant(appointment.status)}>
                      {appointment.status}
                    </Badge>
                  </td>
                  <td>
                    <Button variant="outline-primary" size="sm" className="me-2" onClick={() => handleEdit(appointment)}>
                      Edit
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(appointment.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
      {/* Appointment Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingAppointment ? 'Edit Appointment' : 'Book New Appointment'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Patient</Form.Label>
              <Form.Select
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                required>
                <option value="">Select Patient</option>
                <option value="1">John Doe</option>
                <option value="2">Jane Wilson</option>
                <option value="3">Mike Brown</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Doctor</Form.Label>
              <Form.Select
                value={formData.doctorId}
                onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                required>
                <option value="">Select Doctor</option>
                <option value="1">Dr. Smith (Cardiology)</option>
                <option value="2">Dr. Johnson (Neurology)</option>
                <option value="3">Dr. Davis (Pediatrics)</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Urgency</Form.Label>
              <Form.Select
                value={formData.urgency || 'normal'}
                onChange={e => setFormData({ ...formData, urgency: e.target.value })}>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="emergency">Emergency</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date & Time</Form.Label>
              <Form.Control
                type="datetime-local"
                value={formData.appointmentDateTime}
                onChange={(e) => setFormData({ ...formData, appointmentDateTime: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </Form.Group>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <Button variant="info" type="button" onClick={handleAISuggest} disabled={suggestLoading}>
                {suggestLoading ? <><Spinner animation="border" size="sm" /> Fetching AI Suggestions...</> : '🤖 Get AI Suggestions'}
              </Button>
              <div className="flex-fill"></div>
              <Button variant="secondary" className="me-2" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                {editingAppointment ? 'Update' : 'Book'} Appointment
              </Button>
            </div>
          </Form>
          {suggestError && <Alert variant="danger" className="mt-2">{suggestError}</Alert>}
        </Modal.Body>
      </Modal>
      {/* AI Suggestions Modal */}
      <Modal show={showSuggestModal} onHide={() => setShowSuggestModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>🤖 AI-Recommended Appointments</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {suggestLoading ? <Spinner animation="border" /> : suggestions.length === 0 ? 'No suggestions available.' : (
            <ListGroup>
              {suggestions.map((sugg, idx) => (
                <ListGroup.Item key={idx} action onClick={() => handlePickSuggestion(sugg)}>
                  <div><b>Doctor:</b> {sugg.doctor_name} ({sugg.specialization})</div>
                  <div><b>Date & Time:</b> {sugg.appointment_datetime}</div>
                  <div><b>Priority:</b> {sugg.priority_score}</div>
                  <div style={{ fontSize: '90%', color: '#888' }}>Confidence: {Math.round(sugg.availability_confidence * 100)}%</div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSuggestModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Appointments;