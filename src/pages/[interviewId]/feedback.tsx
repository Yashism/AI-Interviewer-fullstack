import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import FeedbackReport from '../../components/FeedbackReport';

const FeedbackPage = () => {
  const router = useRouter();
  const { interviewId } = router.query;
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    if (interviewId && typeof interviewId === 'string') {
      // First try to fetch from database
      fetch(`/api/get-interview/${interviewId}`)
        .then(response => {
          if (response.ok) {
            return response.json();
          }
          // If not found in database, fallback to original API
          throw new Error('Not found in database');
        })
        .then(interview => {
          if (interview.reportData) {
            setReportData(interview.reportData);
          } else {
            throw new Error('No report data in interview');
          }
        })
        .catch(error => {
          console.log('Database fetch failed, trying original API:', error);
          // Fallback to original API
          fetch(`/api/get-report?interviewId=${interviewId}`)
            .then(response => response.json())
            .then(data => setReportData(data))
            .catch(fallbackError => {
              console.error('Error fetching report:', fallbackError);
              setReportData(null);
            });
        });
    }
  }, [interviewId]);

  if (!reportData) {
    return <div>Loading...</div>;
  }

  return <FeedbackReport reportData={reportData} />;
};

export default FeedbackPage;