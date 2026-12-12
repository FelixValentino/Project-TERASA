import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import { login, getSession } from '../api.js'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (getSession()) return <Navigate to="/admin" replace />

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(form.email.trim(), form.password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <Container className="py-5" style={{ maxWidth: 420 }}>
      <div className="text-center mb-3"><span className="plaque">t.e.rasa</span></div>
      <Card>
        <Card.Body>
          <h1 className="fs-4 mb-3">Login Admin</h1>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={handleChange} required />
            </Form.Group>
            {error && <Alert variant="danger">{error}</Alert>}
            <Button type="submit" className="w-100" disabled={loading}>{loading ? 'Masuk...' : 'Masuk'}</Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  )
}
