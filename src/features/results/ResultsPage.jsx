import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { Card, Button, Spinner, ErrorAlert } from '../../components/UI';

const ResultsPage = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchResults = async () => {
      try {
        const response = await apiClient.get(`/assessments/${assessmentId}/results`);
        if (isMounted) setResults(response.data);
      } catch (err) {
        if (isMounted) setError('Failed to fetch results.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchResults();
    return () => { isMounted = false; };
  }, [assessmentId]);

  const { sortedResults, averageScore, totalAttempts } = useMemo(() => {
    if (!results || results.length === 0) return { sortedResults: [], averageScore: 0, totalAttempts: 0 };
    
    const sorted = [...results].sort((a, b) => b.score - a.score);
    const avg = results.reduce((acc, curr) => acc + curr.score, 0) / results.length;
    
    return {
      sortedResults: sorted,
      averageScore: avg.toFixed(1),
      totalAttempts: results.length
    };
  }, [results]);

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <div className="container"><ErrorAlert message={error} /></div>;

  return (
    <div className="container">
      <Button variant="outline" onClick={() => navigate('/admin')} className="mb-4">
        &larr; Back to Dashboard
      </Button>
      
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl">Leaderboard & Results</h1>
      </div>

      <div className="flex gap-4 mb-6">
        <Card className="flex-col items-center flex" style={{ flex: 1 }}>
          <span className="text-muted">Total Attempts</span>
          <span className="text-2xl mt-2">{totalAttempts}</span>
        </Card>
        <Card className="flex-col items-center flex" style={{ flex: 1 }}>
          <span className="text-muted">Average Score</span>
          <span className="text-2xl mt-2">{averageScore}%</span>
        </Card>
      </div>

      <Card>
        {sortedResults.length === 0 ? (
          <p className="text-muted text-center mt-4 mb-4">No results available yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Candidate Name</th>
                <th>Date Completed</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {sortedResults.map((result, index) => {
                const highestScore = sortedResults[0]?.score;
                const isTop = result.score === highestScore;
                
                return (
                  <tr key={result.attemptId} className={isTop ? 'highlight' : ''}>
                    <td style={{ fontWeight: isTop ? 'bold' : 'normal' }}>
                      #{index + 1} {isTop && '🏆'}
                    </td>
                    <td style={{ fontWeight: isTop ? 'bold' : 'normal' }}>{result.candidateName}</td>
                    <td>{result.date}</td>
                    <td style={{ fontWeight: 600 }}>{result.score}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default ResultsPage;