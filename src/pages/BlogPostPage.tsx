import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Calendar, ArrowLeft, Sparkles } from 'lucide-react';
import { INITIAL_BLOG_POSTS } from '../data/mockData';
import { handleImageError } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = INITIAL_BLOG_POSTS.find((p) => p.slug === slug);

  useDocumentTitle(post ? post.title : 'Article Not Found');

  if (!post) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-black">Article Not Found</h1>
        <Link
          to="/journal"
          className="inline-block px-6 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
        >
          Back to Journal
        </Link>
      </div>
    );
  }

  // Parse markdown-style `### Heading\nParagraph` blocks into semantic JSX
  const blocks = post.content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="w-full bg-[#F9F7F4] min-h-screen pb-20">
      <div className="border-b border-[#E8D6C9]/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-gray-500 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link to="/journal" className="hover:text-black">The Beauty Journal</Link>
          <span>/</span>
          <span className="font-semibold text-black truncate max-w-xs">{post.title}</span>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <Link
          to="/journal"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-black mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to all articles
        </Link>

        <div className="space-y-4 mb-8 text-center sm:text-left">
          <span className="text-[11px] font-bold text-[#7A4E5A] uppercase tracking-widest bg-[#F4ECEE] px-3 py-1 rounded-full inline-block">
            {post.category}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-black leading-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-gray-500 pt-2 border-b border-[#E8D6C9] pb-4">
            <span>
              By <strong>{post.author}</strong>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {post.date}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {post.readTime}
            </span>
          </div>
        </div>

        <div className="aspect-video w-full rounded-3xl overflow-hidden shadow-luxury border border-[#E8D6C9] mb-10 bg-[#FAF7F5]">
          <img
            src={post.imageUrl}
            alt={post.title}
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="bg-white rounded-3xl border border-[#E8D6C9] p-7 sm:p-12 shadow-xs space-y-6 font-sans">
          <p className="font-serif text-xl sm:text-2xl text-black italic font-normal leading-relaxed border-l-4 border-[#7A4E5A] pl-4">
            "{post.excerpt}"
          </p>

          <div className="space-y-4 pt-2 text-sm text-gray-700 leading-relaxed">
            {blocks.map((block, idx) => {
              const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
              if (lines[0].startsWith('### ')) {
                const heading = lines[0].replace(/^###\s+/, '');
                const body = lines.slice(1).join(' ');
                return (
                  <div key={idx} className="space-y-2 pt-2">
                    <h2 className="font-serif text-2xl font-bold text-black">{heading}</h2>
                    {body && <p>{body}</p>}
                  </div>
                );
              }
              return <p key={idx}>{lines.join(' ')}</p>;
            })}
          </div>

          <div className="mt-8 p-6 rounded-2xl bg-[#F5ECE5] border border-[#DEC5C2] space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A4E5A] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> EDITOR'S PICK
            </span>
            <h3 className="font-serif text-xl font-bold text-black">
              Build Your Daily Ritual
            </h3>
            <p className="text-xs text-gray-600">
              Explore curated Korean skincare and everyday essentials tailored to your routine.
            </p>
            <Link
              to="/collection/k-beauty"
              className="inline-block mt-1 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors"
            >
              Shop K-Beauty
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
};
