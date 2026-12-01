
import { useEffect, useState } from "react";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedVideo, setExpandedVideo] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(
          "http://localhost:5001/history"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch history"
          );
        }

        setHistory(data.history || []);
      } catch (err) {
        console.error("History error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getThumbnail = (videoId) =>
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="history-page">
        <h2>Loading your learning history...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-page">
        <h2>Unable to load history</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="history-page">

      <div className="history-header">
        <h1>📚 Learning History</h1>
        <p>
          Revisit your previously analyzed videos
          and track your learning progress.
        </p>
      </div>

      {/* Statistics */}

      <div className="history-stats">

        <div className="history-stat-card">
          <h2>{history.length}</h2>
          <p>Videos Analyzed</p>
        </div>

        <div className="history-stat-card">
          <h2>
            {history.reduce(
              (total, video) =>
                total + video.questions.length,
              0
            )}
          </h2>
          <p>Questions Asked</p>
        </div>

        <div className="history-stat-card">
          <h2>
            {history.reduce(
              (total, video) =>
                total + video.quizAttempts.length,
              0
            )}
          </h2>
          <p>Quiz Attempts</p>
        </div>

      </div>

      {/* Video History */}

      <h2 className="history-section-title">
        Previously Analyzed Videos
      </h2>

      {history.length === 0 ? (

        <div className="empty-history">
          <h3>No learning history yet!</h3>
          <p>
            Analyze your first YouTube video
            to see it here.
          </p>
        </div>

      ) : (

        <div className="history-grid">

          {history.map((video) => {

            const isExpanded =
              expandedVideo === video.videoId;

            const latestAttempt =
              video.quizAttempts[0];

            return (

              <div
                className="history-card"
                key={video.videoId}
              >

                <img
                  src={getThumbnail(video.videoId)}
                  alt="YouTube video thumbnail"
                  className="history-thumbnail"
                />

                <div className="history-card-content">

                  <h3>
                    YouTube Video
                  </h3>

                  <p className="history-date">
                    Analyzed on{" "}
                    {formatDate(video.createdAt)}
                  </p>

                  <div className="history-card-stats">

                    <span>
                      💬 {video.questions.length} Questions
                    </span>

                    <span>
                      📝 {video.quizAttempts.length} Attempts
                    </span>

                  </div>

                  {latestAttempt && (
                    <p className="latest-score">
                      Latest Quiz Score:{" "}
                      <strong>
                        {latestAttempt.score}/
                        {latestAttempt.totalQuestions}
                      </strong>
                    </p>
                  )}

                  <a
                    href={video.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Watch Video ↗
                  </a>

                  <button
                    className="history-details-btn"
                    onClick={() =>
                      setExpandedVideo(
                        isExpanded ? null : video.videoId
                      )
                    }
                  >
                    {isExpanded
                      ? "Hide Details"
                      : "View Details"}
                  </button>

                </div>

                {/* Expanded Details */}

                {isExpanded && (

                  <div className="history-details">

                    <h3>AI Summary</h3>

                    <p>
                      {video.summary || "No summary available."}
                    </p>

                    <hr />

                    <h3>Previous Questions & Answers</h3>

                    {video.questions.length === 0 ? (
                      <p>No questions asked yet.</p>
                    ) : (

                      video.questions.map((item) => (

                        <div
                          className="history-qa"
                          key={item._id}
                        >
                          <strong>
                            You: {item.question}
                          </strong>

                          <p>
                            AI: {item.answer}
                          </p>

                          <small>
                            {formatDate(item.createdAt)}
                          </small>
                        </div>

                      ))

                    )}

                    <hr />

                    <h3>Quiz Attempts</h3>

                    {video.quizAttempts.length === 0 ? (
                      <p>No quiz attempts yet.</p>
                    ) : (

                      video.quizAttempts.map((attempt) => (

                        <div
                          className="history-quiz-attempt"
                          key={attempt._id}
                        >
                          <p>
                            Score:{" "}
                            <strong>
                              {attempt.score}/
                              {attempt.totalQuestions}
                            </strong>
                          </p>

                          <small>
                            {formatDate(attempt.attemptedAt)}
                          </small>
                        </div>

                      ))

                    )}

                  </div>

                )}

              </div>

            );
          })}

        </div>

      )}

    </div>
  );
}

export default History;
