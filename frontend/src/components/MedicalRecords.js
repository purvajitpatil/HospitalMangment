import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Alert, Badge, Spinner } from 'react-bootstrap';
import apiService from '../services/apiService';

const MedicalRecords = ({ user }) => {
  const [records, setRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [aiSummary, setAiSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMedicalRecords();
  }, []);

  const fetchMedicalRecords = async () => {
    try {
      const response = await apiService.getMedicalRecords();
      setRecords(response.data || []);
      setLoading(false);
    } catch (error) {
      setError('Failed to fetch medical records');
      setLoading(false);
    }
  };

  const handleDelete = async (recordId) => {
    if (!window.confirm('Delete this medical record?')) return;
    try {
      await apiService.deleteMedicalRecord(recordId);
      setShowModal(false);
      fetchMedicalRecords();
    } catch (e) {
      setError('Failed to delete record');
    }
  };

  const handleGenerateSummary = async (record) => {
    setSelectedRecord(record);
    setShowSummaryModal(true);
    setAiSummary('');
    setSummaryError('');
    setSummaryLoading(true);
    try {
      const fullText = [record.title, record.description, record.diagnosis, record.prescription, record.testResults].filter(Boolean).join('. ');
      const response = await apiService.summarizeReport(fullText);
      setAiSummary(response.data.summary || 'AI could not generate a summary.');
    } catch (error) {
      setSummaryError('Failed to generate AI summary. Please try again later.');
      setAiSummary('');
    }
    setSummaryLoading(false);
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
        <h1>Medical Records</h1>
        {user?.role === 'DOCTOR' && (
          <Button variant="primary" onClick={() => { setSelectedRecord(null); setShowModal(true); }}>
            Add New Record
          </Button>
        )}
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card>
        <Card.Body>
          <Table striped hover responsive>
            <thead>
              <tr>
                <th>Title</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Diagnosis</th>
                <th>AI Summary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <tr key={record.id}>
                  <td>{record.title}</td>
                  <td>{record.patientName}</td>
                  <td>{record.doctorName}</td>
                  <td>{record.recordDate ? new Date(record.recordDate).toLocaleDateString() : ''}</td>
                  <td>{record.diagnosis}</td>
                  <td>
                    {record.aiSummary ? (
                      <Badge bg="success">Available</Badge>
                    ) : (
                      <Badge bg="secondary">Not Generated</Badge>
                    )}
                  </td>
                  <td>
                    <Button variant="outline-primary" size="sm" className="me-2" onClick={() => {setSelectedRecord(record); setShowModal(true);}}>
                      View Details
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(record.id)}>
                      Delete
                    </Button>
                    <Button variant="outline-success" size="sm" className="ms-2" onClick={() => handleGenerateSummary(record)}>
                      🤖 AI Summary
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedRecord ? 'Medical Record Details' : 'Add New Medical Record'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRecord ? (
            <div>
              <h5>{selectedRecord.title}</h5>
              <hr />
              <p><strong>Patient:</strong> {selectedRecord.patientName}</p>
              <p><strong>Doctor:</strong> {selectedRecord.doctorName}</p>
              <p><strong>Date:</strong> {selectedRecord.recordDate ? new Date(selectedRecord.recordDate).toLocaleString() : ''}</p>
              <p><strong>Description:</strong> {selectedRecord.description}</p>
              <p><strong>Diagnosis:</strong> {selectedRecord.diagnosis}</p>
              <p><strong>Prescription:</strong> {selectedRecord.prescription}</p>
              <p><strong>Test Results:</strong> {selectedRecord.testResults}</p>
            </div>
          ) : (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Title</Form.Label>
                <Form.Control type="text" placeholder="Enter record title" />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={3} placeholder="Enter description" />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Diagnosis</Form.Label>
                <Form.Control type="text" placeholder="Enter diagnosis" />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Prescription</Form.Label>
                <Form.Control as="textarea" rows={2} placeholder="Enter prescription" />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
          {selectedRecord && (
            <Button variant="danger" onClick={() => handleDelete(selectedRecord.id)}>Delete</Button>
          )}
          {!selectedRecord && (
            <Button variant="primary">Save Record</Button>
          )}
        </Modal.Footer>
      </Modal>
      <Modal show={showSummaryModal} onHide={() => setShowSummaryModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>🤖 AI Summary</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div style={{ whiteSpace: 'pre-line', minHeight: '200px' }}>
            {summaryLoading ? <Spinner animation="border" size="sm" className="me-2" />
            : summaryError ? <Alert variant="danger">{summaryError}</Alert>
            : aiSummary ? aiSummary : null}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSummaryModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MedicalRecords;