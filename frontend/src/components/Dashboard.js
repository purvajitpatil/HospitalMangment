import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import apiService from '../services/apiService';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    totalPatients: 0,
    totalDoctors: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.getAppointments();
      const appointments = response.data || [];
      // Calculate stats
      const totalAppointments = appointments.length;
      const todayStr = new Date().toISOString().slice(0, 10);
      const todayAppointments = appointments.filter(app => app.appointmentDateTime && app.appointmentDateTime.slice(0, 10) === todayStr).length;
      const patients = new Set(appointments.map(app => app.patientId));
      const totalPatients = patients.size;
      const doctors = new Set(appointments.map(app => app.doctorId));
      const totalDoctors = doctors.size;
      // Collect most recent N appointments (e.g., 5)
      const sortedAppointments = [...appointments]
        .filter(app => app.appointmentDateTime)
        .sort((a, b) => new Date(b.appointmentDateTime) - new Date(a.appointmentDateTime));
      setStats({ totalAppointments, todayAppointments, totalPatients, totalDoctors });
      setRecentAppointments(sortedAppointments.slice(0, 5));
      setLoading(false);
    } catch (e) {
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'SCHEDULED': return 'primary';
      case 'COMPLETED': return 'success';
      case 'CANCELLED': return 'danger';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div>
      <h1 className="mb-4">Dashboard</h1>
      <Row className="mb-4">
        <Col md={3}>
          <Card className="dashboard-card">
            <Card.Body>
              <Card.Title>Total Appointments</Card.Title>
              <Card.Text className="display-6">{stats.totalAppointments}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card success">
            <Card.Body>
              <Card.Title>Today's Appointments</Card.Title>
              <Card.Text className="display-6">{stats.todayAppointments}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card warning">
            <Card.Body>
              <Card.Title>Total Patients</Card.Title>
              <Card.Text className="display-6">{stats.totalPatients}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card danger">
            <Card.Body>
              <Card.Title>Total Doctors</Card.Title>
              <Card.Text className="display-6">{stats.totalDoctors}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row>
        <Col md={12}>
          <Card>
            <Card.Header>
              <Card.Title>Recent Appointments</Card.Title>
            </Card.Header>
            <Card.Body>
              <Table striped hover responsive>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map(appointment => (
                    <tr key={appointment.id}>
                      <td>{appointment.patientName}</td>
                      <td>{appointment.doctorName}</td>
                      <td>{appointment.appointmentDateTime ? new Date(appointment.appointmentDateTime).toLocaleString() : ''}</td>
                      <td>
                        <Badge bg={getStatusBadgeVariant(appointment.status)}>
                          {appointment.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;