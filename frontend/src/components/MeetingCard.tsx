import React from 'react';
import { Link } from 'react-router-dom';
import { FileAudio, Clock, Tag, TrendingUp } from 'lucide-react';
import { Meeting } from '../services/api';

interface MeetingCardProps {
  meeting: Meeting;
}

const MeetingCard: React.FC<MeetingCardProps> = ({ meeting }) => {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'uploaded':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSentimentColor = (sentiment: string | null) => {
    if (!sentiment) return 'text-gray-500';
    const s = sentiment.toLowerCase();
    if (s.includes('positive') || s.includes('collaborative')) return 'text-green-600';
    if (s.includes('negative') || s.includes('tense')) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <Link
      to={`/meeting/${meeting.id}`}
      className="block bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <FileAudio className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-lg text-gray-900">
            {meeting.title || meeting.filename}
          </h3>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(meeting.status)}`}>
          {meeting.status}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{formatDate(meeting.created_at)}</span>
        </div>

        {meeting.topics_csv && (
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4" />
            <span className="truncate">{meeting.topics_csv}</span>
          </div>
        )}

        {meeting.sentiment_label && (
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            <span className={getSentimentColor(meeting.sentiment_label)}>
              {meeting.sentiment_label}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default MeetingCard;

