import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { Card, Button, Spinner, ErrorAlert } from '../../components/UI';

const AdminDashboard = () => {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const fetchAssessments = async () => {
      try {
        const response = await apiClient.get('/assessments');
        if (isMounted) setAssessments(response.data);
      } catch (err) {
        if (isMounted) setError('Failed to load assessments. Please try again later.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchAssessments();
    return () => { isMounted = false; };
  }, []);

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <div className="container"><ErrorAlert message={error} /></div>;

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl">Admin Dashboard</h1>
      </div>
      
      <Card>
        <h2 className="text-xl mb-4">Active Assessments</h2>
        {assessments.length === 0 ? (
          <p className="text-muted">No assessments found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Questions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id}>
                  <td>{assessment.title}</td>
                  <td>
                    <span style={{ color: 'var(--success)', fontWeight: 500 }}>{assessment.status}</span>
                  </td>
                  <td>{assessment.questionsCount}</td>
                  <td>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => navigate(`/admin/results/${assessment.id}`)}>
                        View Results
                      </Button>
                      <Button onClick={() => navigate(`/attempt/${assessment.id}`)}>
                        Preview Flow
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default AdminDashboard;