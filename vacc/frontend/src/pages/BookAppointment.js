import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const BookAppointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill from navigation state or empty
  const [formData, setFormData] = useState({
    vaccine: location.state?.selectedVaccine?._id || '',
    name: '',
    email: '',
    phone: '',
    bookingDate: '',
    notes: ''
  });

  const [validated, setValidated] = useState(false);

  useEffect(() => {
    fetchVaccines();
    // Pre-fill user data if logged in (check localStorage)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setFormData(prev => ({
          ...prev,
          name: user.name || user.firstName || '',
          email: user.email || '',
          user: user._id
        }));
      } catch (err) {
        console.error("Error parsing user data");
      }
    }
  }, []);

  const fetchVaccines = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/vaccines?isActive=true');
      setVaccines(response.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load vaccines. Please try again later.');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    setSubmitLoading(true);
    setError('');

    try {


      const payload = {
        vaccine: formData.vaccine,
        bookingDate: formData.bookingDate,
        notes: formData.notes,
        userInfo: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone
        }
      };

      // Add user ID if logged in
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        payload.user = user._id;
      } else {
        // If strict user association is required by backend model:
        // payload.user = "guest_or_temp_id"; // But model requires Ref to User.
        // If login is required, we should redirect or handle it.
        // Looking at Booking model: user is required and Ref 'User'.
        // So anonymous booking might fail if we don't handle it.
        // For now assuming user must be logged in or we pass a placeholder if allowed,
        // but let's check if the user is logged in.
        if (!payload.user) {
          toast.error('You must be logged in to book an appointment.');
          navigate('/login', { state: { from: '/book' } });
          return;
        }
      }

      await axios.post('http://localhost:5000/api/bookings', payload);
      navigate('/booking-confirmed');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment.');
      toast.error(err.response?.data?.message || 'Booking failed.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm border-0">
            <Card.Body className="p-4">
              <h2 className="mb-4 text-center fw-bold text-primary">Book Your Vaccine</h2>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <Row className="mb-3">
                  <Col md={12}>
                    <Form.Group controlId="vaccine">
                      <Form.Label>Select Vaccine</Form.Label>
                      <Form.Select
                        name="vaccine"
                        value={formData.vaccine}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Choose a vaccine...</option>
                        {vaccines.map(v => (
                          <option key={v._id} value={v._id}>
                            {v.name} ({v.location})
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        Please select a vaccine.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={12}>
                    <Form.Group controlId="bookingDate">
                      <Form.Label>Preferred Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="bookingDate"
                        value={formData.bookingDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                      <Form.Control.Feedback type="invalid">
                        Please select a valid date.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <h5 className="mt-4 mb-3">Personal Details</h5>

                <Form.Group className="mb-3" controlId="name">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Name is required.
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>Email Address</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Valid email is required.
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="phone">
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Phone number is required.
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-4" controlId="notes">
                  <Form.Label>Additional Notes (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </Form.Group>

                <div className="d-grid">
                  <Button variant="primary" type="submit" size="lg" disabled={submitLoading}>
                    {submitLoading ? 'Booking...' : 'Confirm Booking'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default BookAppointment;
