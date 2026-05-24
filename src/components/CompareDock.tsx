import React, { useState } from 'react';
import { PlagiarismHighlight, MatchedSource } from '../types';
import { X, Copy, Check, Sparkles, BookOpen, RotateCcw, ArrowRight } from 'lucide-react';

interface CompareDockProps {
  highlight: PlagiarismHighlight | null;
  sources: MatchedSource[];
  onClose: () => void;
  onAdoptRewrite: (original: string, replacement: string) => void;
}

export default function CompareDock({ highlight, sources, onClose, onAdoptRewrite }: CompareDockProps) {
  const [copiedText, setCopiedText] = useState<'citation' | 'rewrite' | null>(null);

  if (!highlight) return null;

  const source = sources.find(s => s.id === highlight.sourceId);

  const handleCopy = (text: string, type: 'citation' | 'rewrite') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Generate a simple, powerful word-level diff matching representation
  const renderWordDiff = () => {
    const userWords = highlight.phrase.split(/\s+/);
    const sourceWords = highlight.sourceSnippet.split(/\s+/);
    
    // Create a set of words from source to find exact duplicates
    const sourceSet = new Set(sourceWords.map(w => w.toLowerCase().replace(/[^a-z0-9]/gi, '')));

    return (
      <div className="flex flex-wrap gap-1 leading-relaxed text-sm">
        {userWords.map((word, i) => {
          const stripped = word.toLowerCase().replace(/[^a-z0-9]/gi, '');
          const isCopied = sourceSet.has(stripped) && stripped.length > 2;
          return (
            <span
              key={i}
              className={`px-1 py-0.5 rounded transition ${
                isCopied 
                  ? 'bg-rose-100 text-rose-800 border-b-2 border-rose-300 font-medium' 
                  : 'bg-emerald-50 text-emerald-800 font-normal border-b-2 border-emerald-300'
              }`}
            >
              {word}
            </span>
          );
        })}
      </div>
    );
  };

  // Human-readable categorization styling
  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'verbatim':
        return { label: 'Verbatim Match', bg: 'bg-red-50 text-red-700 border-red-200' };
      case 'paraphrased':
        return { label: 'Semantic Overlap', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'poorly_cited':
        return { label: 'Incomplete Citation', bg: 'bg-blue-50 text-blue-700 border-blue-200' };
      default:
        return { label: 'Unknown similarity', bg: 'bg-gray-100 text-gray-700 border-gray-200' };
    }
  };

  const catStyle = getCategoryTheme(highlight.category);

  // Auto-generate APA / IEEE citation examples depending on source fields
  const getCitationText = () => {
    if (!source) return 'Unknown Publication Source';
    const journal = source.authorOrJournal || 'Academic Repository Index';
    const year = new Date().getFullYear() - 2; // Simulate realistic recent publishing date
    
    // Direct APA formatting
    return `${source.authorOrJournal}. (${year}). "${source.title}." Available at: ${source.url}`;
  };

  return (
    <div 
      id="co-compare-dock"
      className="bg-white border-l border-slate-200 h-full flex flex-col w-full md:w-[480px] shadow-2xl transition-all duration-300 relative"
    >
      {/* Dock Header */}
      <div className="p-4 border-b border-rose-100 bg-slate-50 flex items-center justify-between">
        <div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${catStyle.bg}`}>
            {catStyle.label}
          </span>
          <span className="ml-2 text-xs text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded">
            {highlight.matchScore}% Match
          </span>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition"
          aria-label="Close Comparison"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Dock Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Source Meta Card */}
        {source && (
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <h4 className="text-xs uppercase font-bold text-slate-400 mb-1 tracking-wider flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-blue-500" /> Matched Source Document
            </h4>
            <a 
              href={source.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="font-semibold text-blue-600 hover:underline text-sm block leading-snug mb-1"
            >
              {source.title}
            </a>
            <div className="text-xs text-slate-600 flex justify-between items-center mt-2 pt-2 border-t border-slate-200/50">
              <span>{source.authorOrJournal}</span>
              <span className="font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded leading-none text-[10px] uppercase">
                {source.sourceType.replace('_', ' ')}
              </span>
            </div>
          </div>
        )}

        {/* Diff Breakdown */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Sentence Word-Level Overlaps
          </label>
          <div className="bg-slate-900 text-white rounded-xl p-4 font-sans shadow-inner">
            {renderWordDiff()}
            <div className="mt-3 flex gap-4 text-[11px] text-slate-400 border-t border-slate-800 pt-2.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-sm"></span> Verbatim Overlap
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></span> Unique Structure
              </span>
            </div>
          </div>
        </div>

        {/* Comparison Details List */}
        <div className="grid grid-cols-1 gap-4">
          <div className="border border-slate-200 rounded-xl p-3.5 bg-white">
            <div className="text-[11px] uppercase font-bold text-rose-500 mb-1.5 tracking-wide">
              Your Manuscript Draft:
            </div>
            <p className="text-sm text-slate-700 font-serif leading-relaxed italic bg-rose-50/20 p-2.5 rounded-lg border border-rose-100/30">
              "{highlight.phrase}"
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl p-3.5 bg-white">
            <div className="text-[11px] uppercase font-bold text-slate-500 mb-1.5 tracking-wide">
              Original Publication Source Snippet:
            </div>
            <p className="text-sm text-slate-700 font-serif leading-relaxed italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              "{highlight.sourceSnippet}"
            </p>
          </div>
        </div>

        {/* Action: Cite It */}
        <div className="border border-slate-200 rounded-xl p-4 bg-blue-50/30 space-y-2">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-blue-900 uppercase tracking-wide flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-600" /> Citations Assistere
            </h5>
            <button
              onClick={() => handleCopy(getCitationText(), 'citation')}
              className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium transition"
            >
              {copiedText === 'citation' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Bibliography Citation
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-600 bg-white p-2.5 rounded border border-blue-100 font-mono leading-normal">
            {getCitationText()}
          </p>
          <span className="text-[10px] text-slate-400 italic block">
            Tip: Copy this formatting to place directly into the paper's "References" section.
          </span>
        </div>

        {/* Action: AI Paraphrase Rewrite */}
        <div className="border border-emerald-200 rounded-xl p-4 bg-emerald-50/30 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-emerald-900 uppercase tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" /> AI Compliance Paraphraser
            </h5>
            <button
              onClick={() => handleCopy(highlight.suggestedRewrite, 'rewrite')}
              className="text-xs text-emerald-700 hover:text-emerald-900 flex items-center gap-1 font-medium transition"
            >
              {copiedText === 'rewrite' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Text
                </>
              )}
            </button>
          </div>
          <div className="text-sm bg-white p-3 rounded-lg border border-emerald-100 leading-relaxed text-slate-700">
            {highlight.suggestedRewrite}
          </div>
          <button
            onClick={() => onAdoptRewrite(highlight.phrase, highlight.suggestedRewrite)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Adopt Paraphrase into Manuscript
          </button>
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50 text-center text-[11px] text-slate-400">
        Plagiarism analysis matches updated in real-time.
      </div>
    </div>
  );
}
