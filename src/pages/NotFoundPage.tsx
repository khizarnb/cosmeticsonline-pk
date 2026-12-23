import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page Not Found');

  return (
    <div className="w-full bg-[#F9F7F4] min-h-[65vh] flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8D6C9] p-10 text-center shadow-xs space-y-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#7A4E5A]">
          ERROR 404
        </span>
        <h1 className="font-serif text-4xl font-bold text-black">Page Not Found</h1>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          The page you are looking for doesn't exist or has been moved. Let's get you back to beauty discovery.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors"
          >
            <span>Go Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/collection/all"
            className="px-6 py-3 rounded-full border border-[#E8D6C9] text-black text-xs font-bold uppercase tracking-wider hover:border-black transition-colors"
          >
            Shop All
          </Link>
        </div>
      </div>
    </div>
  );
};
