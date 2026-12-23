// Frontend/src/components/SavedQueryCard.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import DeleteConfirmDialog from './DeleteConfirmDialog';

export default function SavedQueryCard({ query, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="relative p-4 rounded-lg border border-gray-200 hover:border-gray-300">
      <Link to={`/queries/${query.id}`} className="block pr-16">
        <p className="text-sm font-medium text-gray-900">
          {query.title || query.natural_language}
        </p>
        {query.title && (
          <p className="text-sm text-gray-500 mt-0.5">{query.natural_language}</p>
        )}
        <p className="text-xs text-gray-400 mt-2">
          {new Date(query.created_at).toLocaleString()}
        </p>
      </Link>
      <button
        onClick={() => setConfirming(true)}
        className="absolute top-4 right-4 text-xs text-red-500 hover:text-red-700"
      >
        Delete
      </button>
      {confirming && (
        <DeleteConfirmDialog
          message={`Delete "${query.title || query.natural_language}"?`}
          onConfirm={() => { setConfirming(false); onDelete(query.id); }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}