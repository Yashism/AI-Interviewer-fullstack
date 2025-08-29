import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

interface ReportData {
  overall_score: number;
  confidence_score: number;
  communication_score?: number;
  technical_score?: number;
  cultural_fit_score?: number;
  strengths: string[];
  weaknesses: string[];
  recommendations?: string[];
  interview_summary?: string;
  questions: {
    question_asked: string;
    user_response: string;
    ideal_answer: string;
    improvement_suggestions?: string;
    emotions_displayed: string;
    response_quality?: string;
    score?: number;
  }[];
}

const FeedbackReport = ({ reportData }: { reportData: ReportData | null }) => {
  if (!reportData) {
    return <div>No report data available.</div>;
  }

  const { 
    overall_score, 
    confidence_score, 
    communication_score,
    technical_score,
    cultural_fit_score,
    strengths, 
    weaknesses, 
    recommendations,
    interview_summary,
    questions 
  } = reportData;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "#10b981"; // green
    if (score >= 60) return "#f59e0b"; // yellow  
    if (score >= 40) return "#ef4444"; // red
    return "#6b7280"; // gray
  };

  const getQualityBadge = (quality: string) => {
    const colors = {
      excellent: "bg-green-100 text-green-800",
      good: "bg-blue-100 text-blue-800", 
      average: "bg-yellow-100 text-yellow-800",
      poor: "bg-red-100 text-red-800"
    };
    return colors[quality] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="mx-auto max-w-7xl rounded-lg bg-white p-6 md:p-8 border-none shadow-lg">
      <h1 className="mb-6 text-center text-3xl font-bold">
        Interview Feedback Report
      </h1>

      {interview_summary && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">Interview Summary</h2>
          <p className="text-blue-700">{interview_summary}</p>
        </div>
      )}

      <div className="mb-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="text-center">
          <div className="mx-auto w-28 h-28">
            <CircularProgressbar
              value={overall_score || 0}
              text={`${overall_score || 0}%`}
              styles={buildStyles({
                textSize: '18px',
                pathColor: getScoreColor(overall_score || 0),
                textColor: getScoreColor(overall_score || 0),
              })}
            />
          </div>
          <p className="mt-2 font-semibold text-sm">Overall Score</p>
        </div>
        <div className="text-center">
          <div className="mx-auto w-28 h-28">
            <CircularProgressbar
              value={confidence_score || 0}
              text={`${confidence_score || 0}%`}
              styles={buildStyles({
                textSize: '18px',
                pathColor: getScoreColor(confidence_score || 0),
                textColor: getScoreColor(confidence_score || 0),
              })}
            />
          </div>
          <p className="mt-2 font-semibold text-sm">Confidence</p>
        </div>
        {communication_score && (
          <div className="text-center">
            <div className="mx-auto w-28 h-28">
              <CircularProgressbar
                value={communication_score}
                text={`${communication_score}%`}
                styles={buildStyles({
                  textSize: '18px',
                  pathColor: getScoreColor(communication_score),
                  textColor: getScoreColor(communication_score),
                })}
              />
            </div>
            <p className="mt-2 font-semibold text-sm">Communication</p>
          </div>
        )}
        {technical_score && (
          <div className="text-center">
            <div className="mx-auto w-28 h-28">
              <CircularProgressbar
                value={technical_score}
                text={`${technical_score}%`}
                styles={buildStyles({
                  textSize: '18px',
                  pathColor: getScoreColor(technical_score),
                  textColor: getScoreColor(technical_score),
                })}
              />
            </div>
            <p className="mt-2 font-semibold text-sm">Technical</p>
          </div>
        )}
        {cultural_fit_score && (
          <div className="text-center">
            <div className="mx-auto w-28 h-28">
              <CircularProgressbar
                value={cultural_fit_score}
                text={`${cultural_fit_score}%`}
                styles={buildStyles({
                  textSize: '18px',
                  pathColor: getScoreColor(cultural_fit_score),
                  textColor: getScoreColor(cultural_fit_score),
                })}
              />
            </div>
            <p className="mt-2 font-semibold text-sm">Cultural Fit</p>
          </div>
        )}
      </div>

      <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-green-50 p-4 rounded-lg">
          <h2 className="mb-4 text-xl font-semibold text-green-800 flex items-center">
            <span className="mr-2">✅</span> Strengths
          </h2>
          <ul className="space-y-2">
            {strengths && strengths.map((strength, index) => (
              <li key={index} className="text-green-700 bg-white p-2 rounded border-l-4 border-green-400">
                {strength}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <h2 className="mb-4 text-xl font-semibold text-red-800 flex items-center">
            <span className="mr-2">🎯</span> Areas for Improvement
          </h2>
          <ul className="space-y-2">
            {weaknesses && weaknesses.map((weakness, index) => (
              <li key={index} className="text-red-700 bg-white p-2 rounded border-l-4 border-red-400">
                {weakness}
              </li>
            ))}
          </ul>
        </div>
        {recommendations && recommendations.length > 0 && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <h2 className="mb-4 text-xl font-semibold text-blue-800 flex items-center">
              <span className="mr-2">💡</span> Recommendations
            </h2>
            <ul className="space-y-2">
              {recommendations.map((recommendation, index) => (
                <li key={index} className="text-blue-700 bg-white p-2 rounded border-l-4 border-blue-400">
                  {recommendation}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <h2 className="mb-6 text-2xl font-semibold">Detailed Question Analysis</h2>
      {questions && questions.map((q, index) => (
        <div key={index} className="mb-8 rounded-lg bg-white border shadow-sm overflow-hidden">
          <div className="bg-gray-50 p-4 border-b">
            <div className="flex justify-between items-start">
              <h3 className="font-semibold text-lg flex-1">
                <span className="text-blue-600">Q{index + 1}:</span> {q.question_asked}
              </h3>
              <div className="ml-4 flex items-center space-x-2">
                {q.response_quality && (
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getQualityBadge(q.response_quality)}`}>
                    {q.response_quality}
                  </span>
                )}
                {q.score && (
                  <span className="text-sm font-semibold" style={{color: getScoreColor(q.score)}}>
                    {q.score}/100
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <strong className="text-blue-800 block mb-1">Your Response:</strong>
                <p className="text-blue-700">{q.user_response}</p>
              </div>
              
              <div className="bg-green-50 p-3 rounded-lg">
                <strong className="text-green-800 block mb-1">Ideal Answer:</strong>
                <p className="text-green-700">{q.ideal_answer}</p>
              </div>
            </div>
            
            {q.improvement_suggestions && (
              <div className="bg-yellow-50 p-3 rounded-lg">
                <strong className="text-yellow-800 block mb-1">💡 Improvement Suggestions:</strong>
                <p className="text-yellow-700">{q.improvement_suggestions}</p>
              </div>
            )}
            
            <div className="bg-purple-50 p-3 rounded-lg">
              <strong className="text-purple-800 block mb-1">😊 Emotions Displayed:</strong>
              <p className="text-purple-700">{
                Array.isArray(q.emotions_displayed)
                  ? q.emotions_displayed.join(', ')
                  : typeof q.emotions_displayed === 'string'
                    ? q.emotions_displayed.split(/[,\s]+/).join(', ')
                    : 'No emotions data'
              }</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FeedbackReport;