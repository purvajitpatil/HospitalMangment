import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import apiService from '../services/apiService';

const Bills = ({ user }) => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const response = await apiService.getBills();
      setBills(response.data || []);
      setLoading(false);
    } catch (error) {
      setError('Failed to fetch bills');
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'PAID': return 'success';
      case 'PENDING': return 'warning';
      case 'OVERDUE': return 'danger';
      case 'CANCELLED': return 'secondary';
      default: return 'secondary';
    }
  };

  const handlePayment = async (billId) => {
    // Should be replaced with an API call to update payment status
    alert('Payment processing not implemented yet.');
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

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Bills & Payments</h1>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card>
        <Card.Body>
          <Table striped hover responsive>
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Patient</th>
                <th>Service Date</th>
                <th>Consultation</th>
                <th>Tests</th>
                <th>Medication</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map(bill => (
                <tr key={bill.id}>
                  <td>{bill.billNumber}</td>
                  <td>{bill.patientName}</td>
                  <td>{bill.appointmentDate ? new Date(bill.appointmentDate).toLocaleDateString() : ''}</td>
                  <td>${bill.consultationFee?.toFixed(2)}</td>
                  <td>${bill.testFee?.toFixed(2)}</td>
                  <td>${bill.medicationFee?.toFixed(2)}</td>
                  <td><strong>${bill.totalAmount?.toFixed(2)}</strong></td>
                  <td>
                    <Badge bg={getStatusBadgeVariant(bill.paymentStatus)}>
                      {bill.paymentStatus}
                    </Badge>
                  </td>
                  <td>{bill.dueDate ? new Date(bill.dueDate).toLocaleDateString() : ''}</td>
                  <td>
                    <Button variant="outline-primary" size="sm" className="me-2">View Details</Button>
                    {user?.role === 'PATIENT' && bill.paymentStatus !== 'PAID' && (
                      <Button
                        variant={bill.paymentStatus === 'OVERDUE' ? 'danger' : 'success'}
                        size="sm"
                        onClick={() => handlePayment(bill.id)}>
                        Pay Now
                      </Button>
                    )}
                    {bill.paymentStatus === 'PAID' && (
                      <Button variant="outline-secondary" size="sm">Download Receipt</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Bills;