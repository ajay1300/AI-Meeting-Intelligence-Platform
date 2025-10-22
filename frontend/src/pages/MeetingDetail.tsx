import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMeeting, MeetingDetail as MeetingDetailType } from '../services/api';
import { ArrowLeft, Loader2, FileText, CheckCircle, AlertCircle, Tag, TrendingUp } from 'lucide-react';
import KnowledgeGraph from '../components/KnowledgeGraph';

const MeetingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [meeting, setMeeting] = useState<MeetingDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'summary' | 'transcript' | 'insights' | 'graph'>('summary');

  useEffect(() => {
    const fetchMeeting = async () => {
      if (!id) return;
      try {
        const data = await getMeeting(id);
        setMeeting(data);
      } catch (err) {
        console.error('Failed to fetch meeting:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMeeting();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Meeting not found</h2>
          <Link to="/" className="text-blue-600 hover:underline">
            Return to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-blue-600 hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {meeting.title || meeting.filename}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <span>{formatDate(meeting.created_at)}</span>
            <span className="flex items-center gap-1">
              <Tag className="w-4 h-4" />
              {meeting.topics_csv || 'No topics'}
            </span>
            {meeting.sentiment_label && (
              <span className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                {meeting.sentiment_label}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {['summary', 'transcript', 'insights', 'graph'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-6 py-3 text-sm font-medium capitalize ${
                    activeTab === tab
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'summary' && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Summary
                </h2>
                {meeting.summary_text ? (
                  <div className="prose max-w-none">
                    {meeting.summary_text.split('\n').map((para, idx) => (
                      <p key={idx} className="mb-4 text-gray-700">
                        {para}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No summary available yet.</p>
                )}
              </div>
            )}

            {activeTab === 'transcript' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Transcript</h2>
                {meeting.segments.length > 0 ? (
                  <div className="space-y-3">
                    {meeting.segments.map((seg) => (
                      <div key={seg.id} className="border-l-4 border-blue-200 pl-4 py-2">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-gray-500">
                            {Math.floor(seg.start / 60)}:{String(Math.floor(seg.start % 60)).padStart(2, '0')}
                          </span>
                          {seg.speaker && (
                            <span className="text-xs font-medium text-blue-600">{seg.speaker}</span>
                          )}
                        </div>
                        <p className="text-gray-700">{seg.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No transcript segments available.</p>
                )}
              </div>
            )}

            {activeTab === 'insights' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Action Items
                  </h2>
                  {meeting.action_items.length > 0 ? (
                    <div className="space-y-3">
                      {meeting.action_items.map((item) => (
                        <div key={item.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <p className="text-gray-900 mb-2">{item.text}</p>
                          <div className="flex gap-4 text-sm text-gray-600">
                            {item.assignee && <span>Assignee: {item.assignee}</span>}
                            {item.due_date && <span>Due: {item.due_date}</span>}
                            <span className="capitalize">Status: {item.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No action items identified.</p>
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600" />
                    Key Decisions
                  </h2>
                  {meeting.decisions.length > 0 ? (
                    <div className="space-y-3">
                      {meeting.decisions.map((decision) => (
                        <div key={decision.id} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p className="text-gray-900">{decision.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No key decisions recorded.</p>
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-purple-600" />
                    Topics
                  </h2>
                  {meeting.topics.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {meeting.topics.map((topic) => (
                        <span
                          key={topic.id}
                          className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
                        >
                          {topic.tag}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No topics identified.</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'graph' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Knowledge Graph</h2>
                <KnowledgeGraph meeting={meeting} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeetingDetail;

