import React from 'react';
import { User } from '../../types';
import { MOCK_RECOMMENDED_RESOURCES } from '../../data/mockData';
import { Compass, ExternalLink, BookOpen } from 'lucide-react';

interface ExploreFrenchViewProps {
  currentUser: User;
}

export const ExploreFrenchView: React.FC<ExploreFrenchViewProps> = ({ currentUser }) => {
  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/30 text-blue-300 text-xs font-semibold">
          <Compass className="w-3.5 h-3.5" />
          <span>Explore French Books, Newspapers & Media</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Curated French Library</h1>
        <p className="text-slate-300 text-sm">Recommended legal reading material, newspapers (Le Devoir), and music to immerse yourself in Francophonie.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_RECOMMENDED_RESOURCES.map(res => (
          <div key={res.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 text-xs font-bold border border-indigo-800 uppercase">
                {res.type} • {res.level}
              </span>
              <h3 className="text-lg font-bold text-white">{res.title}</h3>
              <p className="text-xs text-indigo-400 font-semibold">{res.authorOrArtist}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{res.description}</p>
            </div>

            <a
              href={res.externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-2 w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all"
            >
              <span>Visit Official Resource</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

    </div>
  );
};
