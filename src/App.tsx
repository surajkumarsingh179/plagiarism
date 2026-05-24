import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  BookOpen,
  CloudUpload,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Layers,
  ExternalLink,
  Copy,
  History,
  Globe,
  RefreshCw,
  Search,
  Check,
  Award,
  BookOpenCheck,
  ChevronRight,
  Info,
  Sliders,
  Maximize2,
  Clock,
  Printer,
  Undo
} from "lucide-react";
import { samplePapers, SamplePaper } from "./data/samples";
import { PlagiarismReport, MatchedSource, PlagiarismHighlight } from "./types";

interface ScanResponse {
  report: PlagiarismReport;
  engine: string;
  warning?: string;
}

export default function App() {
  // Input states
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [selectedDatabases, setSelectedDatabases] = useState<string[]>([
    "arxiv",
    "pubmed",
    "ieee",
    "scholar",
    "github"
  ]);
  const [scanMode, setScanMode] = useState<"semantic" | "express">("semantic");

  // UI state
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<PlagiarismReport | null>(null);
  const [engineUsed, setEngineUsed] = useState("");
  const [selectedHighlight, setSelectedHighlight] = useState<PlagiarismHighlight | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isRewriteCopied, setIsRewriteCopied] = useState(false);
  const [history, setHistory] = useState<PlagiarismReport[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [parsingPdf, setParsingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState("");
  const [scanWarning, setScanWarning] = useState<string | null>(null);

  // Stats
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const characterCount = text.length;

  const stepsList = [
    "Dividing text into academic semantic sentence blocks...",
    "Querying indexing repos and open-source search grounding API...",
    "Benchmarking lexical matches and cross-reference records...",
    "Calculating AI-stylometry pattern signals and citation links..."
  ];

  // Helper to dynamically load external PDFJS library
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) {
        resolve((window as any).pdfjsLib);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js";
      script.onload = () => {
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js";
        resolve(pdfjsLib);
      };
      script.onerror = () => {
        reject(new Error("Failed to load PDF parsing engine from CDN."));
      };
      document.head.appendChild(script);
    });
  };

  // Extract plain-text matches from PDF pages
  const handlePdfFile = async (file: File) => {
    setParsingPdf(true);
    setPdfProgress("Initializing PDF academic parsing engine...");
    try {
      const pdfjsLib = await loadPdfJs();
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
          const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
          const maxPages = pdf.numPages;
          let fullText = "";
          
          for (let i = 1; i <= maxPages; i++) {
            setPdfProgress(`Scraping text structures from page ${i} of ${maxPages}...`);
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
              .map((item: any) => item.str)
              .join(" ");
            fullText += pageText + "\n\n";
          }
          
          if (!fullText.trim()) {
            alert("This document appears to be an image-only PDF. Please support digitized text documents or type research directly.");
          } else {
            setText(fullText.trim());
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
            setTitle(nameWithoutExt);
          }
        } catch (err: any) {
          console.error("Error reading PDF:", err);
          alert("Error parsing PDF structure: " + err.message);
        } finally {
          setParsingPdf(false);
          setPdfProgress("");
        }
      };
      
      reader.onerror = () => {
        alert("Failed to read PDF file binary stream.");
        setParsingPdf(false);
        setPdfProgress("");
      };
      
      reader.readAsArrayBuffer(file);
    } catch (err: any) {
      console.error(err);
      alert("Could not load PDF parsing framework: " + err.message);
      setParsingPdf(false);
      setPdfProgress("");
    }
  };

  // Drag/Drop handling
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        handlePdfFile(file);
      } else if (file.type === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".md") || file.name.endsWith(".tex")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            const rawText = event.target.result as string;
            setText(rawText);
            // Derive title
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
            setTitle(nameWithoutExt);
          }
        };
        reader.readAsText(file);
      } else {
        alert("Please upload a .txt, .md, .tex, or .pdf document for citation matching.");
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        handlePdfFile(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setText(event.target.result as string);
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
            setTitle(nameWithoutExt);
          }
        };
        reader.readAsText(file);
      }
    }
  };

  // Pre-fill sample paper
  const loadSample = (sample: SamplePaper) => {
    setText(sample.text);
    setTitle(sample.title);
    setSelectedHighlight(null);
  };

  // Toggle Database selector
  const toggleDatabase = (db: string) => {
    if (selectedDatabases.includes(db)) {
      setSelectedDatabases(selectedDatabases.filter((d) => d !== db));
    } else {
      setSelectedDatabases([...selectedDatabases, db]);
    }
  };

  // Triggering scanner endpoint
  const executeScan = async () => {
    if (!text || text.trim().length === 0) {
      alert("Please supply research paper text or select a scholarly draft to audit.");
      return;
    }

    setScanning(true);
    setScanStep(0);
    setSelectedHighlight(null);
    setScanWarning(null);

    // Simulate stepping through stages for excellent premium feedback matching compute cycles
    const stepInterval = setInterval(() => {
      setScanStep((prev) => {
        if (prev < stepsList.length - 1) {
          return prev + 1;
        }
        clearInterval(stepInterval);
        return prev;
      });
    }, 550);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          title: title || "Academic Research Manuscript",
          selectedDatabases,
          scanMode
        })
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        throw new Error("The plagiarism database scanner returned an unexpected status code.");
      }

      const data: ScanResponse = await response.json();
      setReport(data.report);
      setEngineUsed(data.engine);
      setScanWarning(data.warning || null);
      
      // Save to local history
      setHistory(prev => {
        const updated = [data.report, ...prev.filter(h => h.paperTitle !== data.report.paperTitle)];
        return updated.slice(0, 8); // Keep last 8 scans
      });

      // Default select the first highlight for easy walkthrough if any exists
      if (data.report.highlights && data.report.highlights.length > 0) {
        setSelectedHighlight(data.report.highlights[0]);
      }
    } catch (err) {
      console.error(err);
      alert("Plagiarism scan failed. Please check backend response logs.");
    } finally {
      setScanning(false);
    }
  };

  const copyText = (content: string) => {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const copyRewrite = (content: string) => {
    navigator.clipboard.writeText(content);
    setIsRewriteCopied(true);
    setTimeout(() => setIsRewriteCopied(false), 2000);
  };

  // Helper for text highlights mapping
  const renderHighlightedDocument = () => {
    if (!report || report.highlights.length === 0) {
      return <p className="text-gray-700 leading-relaxed font-serif whitespace-pre-wrap">{text}</p>;
    }

    // Split text into matches to build custom color overlays
    // Sort highlights from first occurrence to prevent overlap issues
    let currentPos = 0;
    const documentElements: React.ReactNode[] = [];
    const plainText = text;

    // We can do a search based approach. Locate each highlight.phrase in string
    const sortedHighlights = [...report.highlights].map((h, idx) => {
      const startIndex = plainText.indexOf(h.phrase);
      return { ...h, startIndex, length: h.phrase.length, globalIndex: idx };
    }).filter(h => h.startIndex !== -1).sort((a, b) => a.startIndex - b.startIndex);

    if (sortedHighlights.length === 0) {
      return <p className="text-gray-700 leading-relaxed font-serif whitespace-pre-wrap">{text}</p>;
    }

    sortedHighlights.forEach((h, idx) => {
      // Append prior clean block
      if (h.startIndex > currentPos) {
        documentElements.push(
          <span key={`clean-${idx}`} className="whitespace-pre-wrap">
            {plainText.substring(currentPos, h.startIndex)}
          </span>
        );
      }

      // Append styled block
      let categoryBg = "bg-amber-100 hover:bg-amber-200 text-amber-900 border-b-2 border-amber-400"; // Paraphrased default
      if (h.category === "verbatim") {
        categoryBg = "bg-red-100 hover:bg-red-200 text-red-900 border-b-2 border-red-400";
      } else if (h.category === "poorly_cited") {
        categoryBg = "bg-yellow-100 hover:bg-yellow-200 text-yellow-900 border-b-2 border-yellow-400";
      }

      const isCurrentSelection = selectedHighlight && selectedHighlight.phrase === h.phrase;

      documentElements.push(
        <button
          key={`highlight-${idx}`}
          className={`cursor-pointer transition-all duration-200 rounded px-1 py-0.5 text-left font-serif whitespace-pre-wrap inline ${categoryBg} ${
            isCurrentSelection ? "ring-2 ring-indigo-600 font-semibold scale-[1.01]" : ""
          }`}
          onClick={() => setSelectedHighlight(report.highlights[h.globalIndex])}
          title={`Overlap Match: ${h.matchScore}% - See Comparison details`}
          id={`ref-phrase-${idx}`}
        >
          {plainText.substring(h.startIndex, h.startIndex + h.length)}
          <span className="text-[10px] font-sans ml-1 uppercase px-1 py-0.2 rounded-sm bg-white/70 font-bold tracking-tight select-none">
            {h.category === 'verbatim' ? 'Verbatim' : h.category === 'paraphrased' ? 'Paraphrase' : 'Cite Alert'} ({h.matchScore}%)
          </span>
        </button>
      );

      currentPos = h.startIndex + h.length;
    });

    // Remainder block
    if (currentPos < plainText.length) {
      documentElements.push(
        <span key="clean-end" className="whitespace-pre-wrap">
          {plainText.substring(currentPos)}
        </span>
      );
    }

    return (
      <div className="text-gray-800 leading-relaxed font-serif text-base text-justify bg-amber-50/20 p-5 rounded-lg border border-amber-900/5 h-[500px] overflow-y-auto shadow-inner print-full-height">
        {documentElements}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      {/* Editorial Corporate Header Section */}
      <header className="border-b border-slate-200 bg-white shadow-xs py-4 px-6 md:px-12 sticky top-0 z-40 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-lg text-white shadow-xs">
              <BookOpenCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                ScholarlyGuard AI <span className="text-xs bg-indigo-50 text-indigo-700 font-medium px-2 py-0.5 rounded border border-indigo-200">Plagiarism Grounding Engine</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                AI similarity analysis cross-referencing global academic databases and open-source catalogs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if(report) { window.print(); } else { alert("Please complete a plagiarism report scan first."); }
              }}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-2xs"
              id="btn-print"
            >
              <Printer className="w-3.5 h-3.5" /> Print Summary
            </button>
            <span className="text-xs text-slate-400 font-medium">
              Academic Compliance Protocol v3.9
            </span>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Workspace Input Column (grid: 5 lines on desktop) */}
        <div className="lg:col-span-5 flex flex-col gap-6 print:hidden">
          
          {/* Main Workspace input Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-800 text-sm tracking-wide uppercase flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" /> Grounding Parameters
              </h2>
              <div className="flex items-center gap-1.5 bg-slate-100 rounded-md p-0.5">
                <button
                  onClick={() => setScanMode("semantic")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                    scanMode === "semantic"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-semantic-mode"
                >
                  Deep Grounded
                </button>
                <button
                  onClick={() => setScanMode("express")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                    scanMode === "express"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-express-mode"
                >
                  Local Fast
                </button>
              </div>
            </div>

            {/* Title text */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase">Manuscript Title</label>
              <input
                type="text"
                placeholder="Enter document title (e.g. Deep Neural Networks for CT Segmentation)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all bg-slate-50/50"
                id="input-title"
              />
            </div>

            {/* Document upload / plain-text paste */}
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-500 uppercase">Document Manuscript</label>
                <span className="text-[11px] text-slate-400 font-semibold bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                  {wordCount} Words | {characterCount} Chars
                </span>
              </div>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl p-3 flex flex-col gap-2 transition-all h-[360px] ${
                  dragOver
                    ? "border-indigo-600 bg-indigo-50/40"
                    : "border-slate-200 bg-slate-50/30 hover:bg-slate-50/60"
                }`}
              >
                <textarea
                  placeholder="Paste raw research findings, full-text papers format, or drop a scholar draft file here (minimum 25 words value for matching algorithms to operate reliably)..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full flex-1 bg-transparent text-sm resize-none outline-none font-sans overflow-y-auto leading-relaxed"
                  id="textarea-document"
                />

                {parsingPdf && (
                  <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center p-6 text-center z-10 rounded-xl">
                    <div className="relative flex items-center justify-center mb-3">
                      <div className="absolute w-12 h-12 border-4 border-indigo-600/20 rounded-full animate-ping"></div>
                      <div className="w-10 h-10 border-t-2 border-indigo-600 border-r-2 border-indigo-200 rounded-full animate-spin"></div>
                      <FileText className="w-4 h-4 text-indigo-600 absolute" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">Processing Scientific PDF...</p>
                    <p className="text-[11px] text-slate-500 font-medium max-w-[245px] mt-1 pr-1 font-mono">{pdfProgress}</p>
                  </div>
                )}

                {text.length === 0 && !parsingPdf && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none select-none">
                    <CloudUpload className="w-12 h-12 text-slate-400 stroke-[1.5] mb-2" />
                    <p className="text-xs font-semibold text-slate-600">Drag & Drop Draft File (.txt, .md, .tex, .pdf)</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-[280px]">
                      Or simply paste your raw findings right here to activate comparative academic matching
                    </p>
                    <label className="mt-4 px-3 py-1.5 bg-indigo-650 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-indigo-700 pointer-events-auto transition">
                      Browse Files
                      <input
                        type="file"
                        accept=".txt,.md,.tex,.pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
                
                {text.length > 0 && !parsingPdf && (
                  <button
                    onClick={() => { setText(""); setTitle(""); setSelectedHighlight(null); }}
                    className="absolute bottom-3 right-3 text-xs font-semibold text-rose-600 hover:text-rose-800 bg-white border border-slate-200 px-2 py-1.5 rounded-md hover:bg-slate-5 shadow-2xs pointer-events-auto transition"
                    title="Clear content editor"
                    id="btn-clear-text"
                  >
                    Clear Slate
                  </button>
                )}
              </div>
            </div>

            {/* Target Database Repos checkboxes */}
            <div className="flex flex-col gap-2 bg-slate-50/50 rounded-xl p-4 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-slate-500" /> Focus Matching Indexes
                </label>
                <span className="text-[10px] text-indigo-700 font-bold">
                  {selectedDatabases.length} Repos Enabled
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-1">
                {[
                  { id: "arxiv", name: "arXiv Repo", desc: "Physics & CS" },
                  { id: "pubmed", name: "PubMed Cent.", desc: "Bio-Medicine" },
                  { id: "ieee", name: "IEEE Xplore", desc: "Engineering & Tech" },
                  { id: "scholar", name: "Google Scholar", desc: "Scientific Index" },
                  { id: "github", name: "GitHub Portals", desc: "Open Repo Codes" },
                  { id: "web", name: "Web Resources", desc: "Universal Wiki" }
                ].map((db) => {
                  const active = selectedDatabases.includes(db.id);
                  return (
                    <button
                      key={db.id}
                      onClick={() => toggleDatabase(db.id)}
                      className={`flex flex-col items-start p-2 rounded-lg border text-left transition ${
                        active
                          ? "bg-indigo-50/60 border-indigo-200 text-indigo-900"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                      id={`checkbox-db-${db.id}`}
                    >
                      <span className="text-xs font-bold flex items-center gap-1 shadow-2xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-indigo-600" : "bg-slate-300"}`}></span>
                        {db.name}
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium leading-none mt-1">{db.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={executeScan}
              disabled={scanning || text.trim().length === 0}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide text-white shadow-md flex items-center justify-center gap-2 transition-all ${
                text.trim().length === 0
                  ? "bg-slate-300 cursor-not-allowed shadow-none"
                  : scanning
                  ? "bg-indigo-750 bg-indigo-750"
                  : "bg-indigo-650 hover:bg-indigo-700 bg-indigo-600 hover:scale-[1.01] active:scale-100"
              }`}
              id="btn-scan"
            >
              {scanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>COMMENCING SCAN PROCESS ({scanStep + 1}/4)...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-200 fill-amber-200" />
                  <span>GROUNDED AI PLAGIARISM CHECK</span>
                </>
              )}
            </button>
          </div>

          {/* Preset Academic Drafts menu */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
            <h3 className="font-bold text-xs text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-500" /> Loaded Scientific Sandbox Drafts
            </h3>
            <p className="text-[11px] text-slate-500 -mt-1 font-medium leading-relaxed">
              Select one of our verified, high-fidelity sample drafts illustrating different levels of originality and citations structures.
            </p>
            <div className="flex flex-col gap-2 mt-1">
              {samplePapers.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => loadSample(sp)}
                  className="flex flex-col items-start p-2.5 rounded-lg border border-slate-200 hover:border-indigo-400 bg-slate-50/40 hover:bg-white text-left transition group"
                  id={`btn-load-sample-${sp.id}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 truncate max-w-[260px]">
                      {sp.title}
                    </span>
                    <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 shrink-0 transition" />
                  </div>
                  <span className="text-[10px] text-indigo-700 font-bold bg-indigo-50/80 px-1.5 py-0.2 rounded mt-1 select-none">
                    {sp.category}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 line-clamp-1 leading-snug">{sp.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* History widget mapping (Client side only persistence) */}
          {history.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col gap-2">
              <h3 className="font-bold text-xs text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-slate-500" /> Recent compliance Audits ({history.length})
              </h3>
              <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto">
                {history.map((h, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setReport(h);
                      if (h.highlights && h.highlights.length > 0) {
                        setSelectedHighlight(h.highlights[0]);
                      }
                    }}
                    className="flex justify-between items-center p-2 rounded hover:bg-slate-50 border border-transparent hover:border-slate-150 transition text-left"
                    id={`btn-history-item-${idx}`}
                  >
                    <span className="text-xs font-semibold text-slate-700 truncate max-w-[200px]" title={h.paperTitle}>
                      {h.paperTitle}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        h.overallScore > 35
                          ? "bg-red-50 text-red-700"
                          : h.overallScore > 15
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}>
                        {h.overallScore}% Similarity
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {h.wordCount} words
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right report view panel (Grid 7 lines on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-6 print:col-span-12 print:w-full">

          {/* Scanning Overlay loading State */}
          {scanning && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 min-h-[500px] flex flex-col items-center justify-center text-center">
              <div className="relative flex items-center justify-center mb-6">
                <div className="absolute w-20 h-20 border-4 border-indigo-600/20 rounded-full animate-ping"></div>
                <div className="w-16 h-16 border-t-4 border-indigo-600 border-r-4 border-indigo-200 rounded-full animate-spin"></div>
                <Search className="w-6 h-6 text-indigo-600 absolute" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Commencing Deep Document Search...</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-[380px]">
                Grounding against indexed publications database clusters to identify plagiarised blocks and missing annotations.
              </p>

              {/* Steps Progress Checklist */}
              <div className="mt-8 flex flex-col gap-3.5 w-full max-w-[420px] bg-slate-50 p-5 rounded-xl border border-slate-150 shadow-inner text-left">
                {stepsList.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      {scanStep > idx ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 fill-emerald-50" />
                      ) : scanStep === idx ? (
                        <RefreshCw className="w-4.5 h-4.5 text-indigo-600 animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-350 bg-white"></div>
                      )}
                    </div>
                    <span className={`text-xs ${
                      scanStep > idx
                        ? "text-slate-500 font-medium line-through"
                        : scanStep === idx
                        ? "text-indigo-800 font-bold"
                        : "text-slate-400 font-medium"
                    }`}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold font-mono">
                  Current Engine: {scanMode === 'semantic' ? "AI Internet Search Grounding" : "Sub-second Lexical Audit"}
                </p>
              </div>
            </div>
          )}

          {/* Empty state: Waiting for interaction / scan execution */}
          {!scanning && !report && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-8 flex flex-col items-center justify-center text-center h-full min-h-[520px]">
              <div className="w-20 h-20 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center mb-5 text-slate-400 shadow-inner">
                <FileText className="w-10 h-10 stroke-[1.25]" />
              </div>
              <h3 className="text-slate-850 text-base font-bold">Scientific Report Center</h3>
              <p className="text-xs text-slate-500 max-w-[360px] leading-relaxed mt-2">
                Conduct a scan of your research manuscript or click any Sandbox Drafts pattern to pre-populate results instantly.
              </p>
              
              <div className="mt-6 p-4 rounded-xl border border-slate-150 bg-slate-50/50 max-w-sm text-left">
                <h4 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-indigo-600" /> Platform Highlights
                </h4>
                <ul className="text-slate-500 text-[10.5px] font-medium leading-relaxed mt-2 flex flex-col gap-1.5 list-disc pl-4">
                  <li>AI Grounding integrates Google Search queries directly on claims mapping.</li>
                  <li>Double-checks bracketed bibliography counts to spot phantom references.</li>
                  <li>Highlights verbatim matching vs adaptive sentence rephrasings.</li>
                  <li>Predicts GPT/LLM writing stylometry markers and typical lexical structures.</li>
                </ul>
              </div>
            </div>
          )}

          {/* Full Plagiarism Interactive Report View */}
          {!scanning && report && (
            <div className="flex flex-col gap-6" id="report-view-container">

              {/* PRESTIGE PRINTING TEMPLATE HEADER (visible ONLY when printed, i.e., print:block hidden) */}
              <div className="hidden print:block bg-white p-8 border-4 border-double border-slate-800 rounded-lg max-w-5xl mx-auto mb-4 text-slate-900 font-sans shadow-none">
                <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-5">
                  <div>
                    <h1 className="text-xl font-black tracking-tight uppercase text-slate-950">
                      Official Academic Compliance Audit Certificate
                    </h1>
                    <p className="text-[10px] font-mono text-slate-500 mt-1">
                      VERIFICATION ID: SG-PUB-{report.analyzedAt.substring(0, 10).replace(/[^0-9]/g, "")}-{report.overallScore}
                    </p>
                    <p className="text-[10px] font-bold text-slate-700 mt-1 uppercase tracking-wider">
                      SCHOLARLYGUARD AI GROUNDING AUDIT UNIT
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1.5 text-xs font-black tracking-widest border ${
                      report.overallScore > 35 
                        ? "bg-red-50 text-red-900 border-red-200" 
                        : "bg-emerald-50 text-emerald-900 border-emerald-200"
                    }`}>
                      {report.overallScore > 35 ? "REVISION MANDATED" : "APPROVED COMPLIANT"}
                    </span>
                    <p className="text-[9px] text-slate-400 mt-1 font-mono">PROTOCOL SECURE v3.9</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 text-xs mb-5 border-b border-slate-200 pb-5">
                  <div>
                    <p className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Manuscript Title</p>
                    <p className="font-extrabold text-slate-900 text-xs mt-1 leading-snug">{report.paperTitle}</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Audit Timestamp</p>
                    <p className="font-extrabold text-slate-900 text-xs mt-1">
                      {new Date(report.analyzedAt).toLocaleDateString()} at {new Date(report.analyzedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Index Repos Coverage</p>
                    <p className="font-extrabold text-slate-900 text-xs mt-1">
                      {selectedDatabases.map(d => d.toUpperCase()).join(", ")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 mb-5">
                  <div className="text-center border-r border-slate-200">
                    <span className="text-xl font-black font-mono block text-slate-900">{report.overallScore}%</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Overlap Index</span>
                  </div>
                  <div className="text-center border-r border-slate-200">
                    <span className="text-xl font-black font-mono block text-slate-900">{report.uniquePercentage}%</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Originality Ratio</span>
                  </div>
                  <div className="text-center border-r border-slate-200">
                    <span className="text-sm font-black block text-slate-950 mt-1">{report.aiStylometry?.writingStyleLabel}</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Stylometry Probe</span>
                  </div>
                  <div className="text-center">
                    <span className="text-sm font-black block text-slate-950 mt-1">{report.citationAudit?.rating}</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Citation Grade</span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-normal font-serif italic mb-5 border-l-4 border-indigo-600 pl-4 py-1.5 bg-indigo-50/20 pr-3 rounded">
                  "ScholarlyGuard AI certifies that this manuscript was processed against global research indices, thesis registries, arXiv publications, and synthetic writing stylistic indicators. The similarity values listed represent overall alignments with ground truth sources."
                </p>

                <div className="grid grid-cols-2 gap-12 mt-8 text-center text-[10px] pt-8 border-t border-dashed border-slate-250">
                  <div>
                    <div className="w-44 border-b border-slate-300 mx-auto mb-2"></div>
                    <p className="font-bold text-slate-500 uppercase tracking-widest">Institutional Checking Officer</p>
                  </div>
                  <div>
                    <div className="w-44 border-b border-slate-300 mx-auto mb-2 text-indigo-600/70 font-serif italic font-medium">Digital Signature ID Secure</div>
                    <p className="font-bold text-slate-500 uppercase tracking-widest">Authorized Security Key</p>
                  </div>
                </div>
              </div>

              {/* Dynamic Warning Indicator / Graceful Fallback Notice */}
              {scanWarning === "quota_exceeded" && (
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-900 text-xs font-medium flex gap-3 items-start shadow-2xs print:hidden">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-amber-950 text-sm">Gemini Scan limit Reached (API Quota Exceeded)</h4>
                    <p className="text-amber-850 leading-relaxed mt-1">
                      ScholarlyGuard automatically activated our Offline Academic Rule-Engine Fallback to complete your scan with zero interruption! Your results, match distribution metrics, bracketed reference consistency check, and rewrites have been compiled successfully on-device.
                    </p>
                  </div>
                </div>
              )}

              {scanWarning && scanWarning !== "quota_exceeded" && (
                <div className="bg-amber-50/70 border border-amber-200/80 p-4 rounded-xl text-amber-900 text-xs font-medium flex gap-3 items-start shadow-2xs print:hidden">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-amber-950 text-sm">Notice: Online Grounding Warning</h4>
                    <p className="text-amber-800 leading-relaxed mt-1">
                      The remote database scan recorded: "{scanWarning}". Our high-fidelity local scholastic rule engine successfully completed the check.
                    </p>
                  </div>
                </div>
              )}

              {/* Giant Metric Scores Banner */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col md:flex-row items-center gap-6 justify-between">
                
                {/* Score Circles container */}
                <div className="flex items-center gap-6 justify-center md:justify-start w-full md:w-auto">
                  
                  {/* Circle 1: Plagiarism Overlap percentage */}
                  <div className="flex flex-col items-center">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-24 h-24" viewBox="0 0 36 36">
                        <circle className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" cx="18" cy="18" r="15.915" />
                        <circle
                          className={`transition-all duration-1000 ${
                            report.overallScore > 35 ? "text-rose-500" : report.overallScore > 15 ? "text-amber-500" : "text-emerald-500"
                          }`}
                          strokeWidth="3.2"
                          strokeDasharray={`${report.overallScore}, 100`}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          cx="18"
                          cy="18"
                          r="15.915"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-xl md:text-2xl font-black font-mono leading-none">{report.overallScore}%</span>
                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-tight">Overlap</span>
                      </div>
                    </div>
                  </div>

                  {/* Circle 2: Unique scholarly contributions */}
                  <div className="flex flex-col items-center">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-24 h-24" viewBox="0 0 36 36">
                        <circle className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" cx="18" cy="18" r="15.915" />
                        <circle
                          className="text-indigo-600"
                          strokeWidth="3.2"
                          strokeDasharray={`${report.uniquePercentage}, 100`}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          cx="18"
                          cy="18"
                          r="15.915"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-xl md:text-2xl font-black font-mono leading-none">{report.uniquePercentage}%</span>
                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-tight">Unique</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Score explanations text */}
                <div className="flex-1 text-center md:text-left">
                  <div className="flex flex-col md:flex-row md:items-center gap-2">
                    <h3 className="text-slate-900 font-extrabold text-base tracking-tight">{report.paperTitle}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 font-semibold flex items-center justify-center md:justify-start gap-1">
                    <Clock className="w-3 h-3" /> Audited on {new Date(report.analyzedAt).toLocaleDateString()} at {new Date(report.analyzedAt).toLocaleTimeString()}
                  </p>
                  
                  {/* Horizontal Segmented Bar matching sources */}
                  <div className="mt-4 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span>Index Distribution Matching</span>
                      <span className="text-slate-400">(Combined ratio)</span>
                    </div>
                    
                    <div className="w-full bg-slate-100 h-3 rounded-full flex overflow-hidden shadow-2xs border border-slate-150">
                      <div
                        style={{ width: `${report.matchDistribution?.academicPercentage || 0}%` }}
                        className="bg-rose-500 h-full transition-all"
                        title={`Academic Repos mapping: ${report.matchDistribution?.academicPercentage}%`}
                      />
                      <div
                        style={{ width: `${report.matchDistribution?.openSourcePercentage || 0}%` }}
                        className="bg-amber-400 h-full transition-all"
                        title={`Open Source Code / Wikipedia Web: ${report.matchDistribution?.openSourcePercentage}%`}
                      />
                      <div
                        style={{ width: `${report.matchDistribution?.aiPercentage || 0}%` }}
                        className="bg-indigo-400 h-full transition-all"
                        title={`AI Text stylistic alignment: ${report.matchDistribution?.aiPercentage}%`}
                      />
                      <div
                        style={{ width: `${report.matchDistribution?.properlyCitedPercentage || 0}%` }}
                        className="bg-emerald-400 h-full transition-all"
                        title={`Correct scholarly attribution percentage: ${report.matchDistribution?.properlyCitedPercentage}%`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 font-semibold text-[10px] text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-rose-500 shrink-0 inline-block"></span> Academic: {report.matchDistribution?.academicPercentage}%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-amber-400 shrink-0 inline-block"></span> Open-Source / Web: {report.matchDistribution?.openSourcePercentage}%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-indigo-400 shrink-0 inline-block"></span> Synthetics: {report.matchDistribution?.aiPercentage}%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-400 shrink-0 inline-block font-bold text-slate-600">
                          Proper Citation: {report.matchDistribution?.properlyCitedPercentage}%
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic highlighted interactive viewer layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-12">
                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-slate-800 font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                        <BookOpenCheck className="w-4 h-4 text-indigo-600" /> Grounding Highlight Reader
                      </h2>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Click on colored fragments to review comparative database entries
                      </span>
                    </div>

                    {renderHighlightedDocument()}

                    <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-150 text-[11px] text-slate-500 font-semibold">
                      <span className="text-xs font-extrabold text-slate-700">LEGEND:</span>
                      <span className="flex items-center gap-1 border-r border-slate-300 pr-3">
                        <span className="w-3 h-3 rounded bg-red-100 border border-red-300 inline-block"></span> Verbatim Match
                      </span>
                      <span className="flex items-center gap-1 border-r border-slate-300 pr-3">
                        <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300 inline-block"></span> Paraphrased Overlap
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-yellow-150 bg-yellow-100 border border-yellow-300 inline-block"></span> Poor Cite format
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive side comparison block */}
              {selectedHighlight && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col gap-4 ring-2 ring-indigo-500 ring-offset-2 transition-all duration-300" id="comparison-card">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                        selectedHighlight.category === "verbatim"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : selectedHighlight.category === "paraphrased"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                      }`}>
                        {selectedHighlight.category === "verbatim"
                          ? "Literal Verbatim Match"
                          : selectedHighlight.category === "paraphrased"
                          ? "Heuristic Paraphrasing"
                          : "Citation Inadequacy / Poor Attribution"}
                      </span>
                      <span className="text-xs text-slate-500 font-bold">
                        Score: {selectedHighlight.matchScore}%
                      </span>
                    </div>
                    
                    <button
                      onClick={() => {
                        const originalSource = report.sources.find(s => s.id === selectedHighlight.sourceId);
                        if(originalSource) {
                          alert(`Matching Publication source metadata:\nTitle: ${originalSource.title}\nRepository: ${originalSource.authorOrJournal}\nLink: ${originalSource.url}`);
                        }
                      }}
                      className="text-[11px] font-bold text-indigo-650 text-indigo-600 hover:underline flex items-center gap-1 self-start print:hidden"
                      id="btn-view-meta"
                    >
                      <Info className="w-3 h-3" /> View Source Metadata
                    </button>
                  </div>

                  {/* Comparative Side-by-Side Panels */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Your manuscript snippet */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col gap-2">
                      <h4 className="text-xs font-extrabold font-sans text-slate-500 uppercase tracking-wider">
                        Your Manuscript Snippet
                      </h4>
                      <p className="text-sm font-medium leading-relaxed font-serif text-slate-800">
                        "{selectedHighlight.phrase}"
                      </p>
                    </div>

                    {/* Copied source original snippet */}
                    <div className="bg-amber-50/10 p-4 rounded-xl border border-amber-950/10 flex flex-col gap-2 relative">
                      <h4 className="text-xs font-extrabold font-sans text-amber-800/80 uppercase tracking-wider">
                        Matched Library Reference Snippet
                      </h4>
                      <p className="text-sm font-medium leading-relaxed font-serif text-slate-800 italic">
                        "{selectedHighlight.sourceSnippet}"
                      </p>
                      <span className="text-[10px] text-slate-400 absolute bottom-3 right-3 select-none">
                        RefID: {selectedHighlight.sourceId}
                      </span>
                    </div>
                  </div>

                  {/* Similarity Explanation and analysis */}
                  <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-150/60">
                    <p className="text-xs text-indigo-950 leading-relaxed font-semibold flex gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span><strong>Similarity Diagnostic:</strong> {selectedHighlight.explanation}</span>
                    </p>
                  </div>

                  {/* Scholarly rewrite Suggestion */}
                  <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-250 border-emerald-200 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Recommended Academic Corrective Action
                      </h4>
                      <button
                        onClick={() => copyRewrite(selectedHighlight.suggestedRewrite)}
                        className="py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold flex items-center gap-1 transition shadow-2xs print:hidden"
                        id="btn-copy-rewrite"
                      >
                        {isRewriteCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {isRewriteCopied ? "Copied!" : "Copy Rewrite Option"}
                      </button>
                    </div>
                    <p className="text-sm font-medium font-serif leading-relaxed text-slate-800 bg-white/70 p-3 rounded-lg border border-emerald-900/5">
                      {selectedHighlight.suggestedRewrite}
                    </p>
                  </div>
                </div>
              )}

              {/* Dynamic source journals matching inventory index */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-slate-800 font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-indigo-600" /> Matched Academic Artifact repositories ({report.sources.length})
                  </h2>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">
                    Search Grounding Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.sources.map((src) => (
                    <div
                      key={src.id}
                      className="p-4 rounded-xl border border-slate-150 hover:border-slate-300 bg-white shadow-2xs flex flex-col gap-2 justify-between transition group"
                      id={`source-card-${src.id}`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-sm ${
                            src.sourceType === "academic"
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}>
                            {src.sourceType === "academic" ? "Academic Journal" : "Open-Source Repository"}
                          </span>
                          <span className="text-xs font-extrabold text-rose-600 bg-rose-50/60 px-2 py-0.5 rounded border border-rose-100">
                            {src.matchScore}% Match Overlap
                          </span>
                        </div>
                        <h4 className="text-xs font-bold font-sans text-slate-800 group-hover:text-indigo-600 transition truncate mt-1" title={src.title}>
                          {src.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-medium">
                          <strong>Indexed Via:</strong> {src.authorOrJournal}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-1">
                        <span className="text-[10.5px] text-slate-400 font-semibold">
                          Logged items: {src.matchedLinesCount} segments
                        </span>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-bold inline-flex"
                          title="Open database publication record in new tab"
                          id={`link-source-${src.id}`}
                        >
                          Access Record <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI stylometry analytics & Integrity checks */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                
                {/* Panel 1: AI Stylometry Analysis */}
                <div className="md:col-span-6 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4.5 h-4.5 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">AI Writing Stylometry Probe</h3>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500 font-bold">GPT/LLM Probability Density</span>
                      <span className={`text-xs font-bold uppercase rounded px-2 py-0.5 ${
                        report.aiStylometry?.aiProbability > 50
                          ? "bg-amber-105 bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-250"
                      }`}>
                        {report.aiStylometry?.writingStyleLabel}
                      </span>
                    </div>

                    {/* Progress Bar stylometry */}
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden shadow-2xs">
                      <div
                        style={{ width: `${report.aiStylometry?.aiProbability}%` }}
                        className={`h-full transition-all duration-1000 ${
                          report.aiStylometry?.aiProbability > 50 ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                      />
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
                      <span>HUMAN</span>
                      <span className="text-xs text-slate-800 font-black">{report.aiStylometry?.aiProbability}%</span>
                      <span>SYNTHETIC</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 flex-1">
                    <h4 className="text-[11.5px] font-bold text-slate-500 uppercase">Detection Integrity Indicators</h4>
                    <div className="flex flex-col gap-1.5 mt-1">
                      {report.aiStylometry?.indicators?.map((ind, idx) => (
                        <div key={idx} className="flex gap-2 text-[11px] text-slate-600 bg-slate-50/50 p-2 rounded border border-slate-100 leading-normal font-semibold">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                          <span>{ind}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Panel 2: Academic Citation Audit checks */}
                <div className="md:col-span-6 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Info className="w-4.5 h-4.5 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Citation & Bibliography Audit</h3>
                  </div>

                  {/* Rating indicator */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2 justify-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Citation Health Metric</span>
                    <p className="text-slate-800 font-black text-sm tracking-tight flex items-center gap-1.5 mt-0.5">
                      <Award className="w-4.5 h-4.5 text-indigo-500" /> {report.citationAudit?.rating}
                    </p>
                    <div className="flex justify-between text-[11px] text-slate-500 font-semibold mt-2.5 pt-2 border-t border-slate-200/60">
                      <span>Citations Cited In-Text: <strong>{report.citationAudit?.citationsFoundCount}</strong></span>
                      <span>References Mapped: <strong>{report.citationAudit?.verifiedCitationsCount}</strong></span>
                    </div>
                  </div>

                  {/* Warnings alert for bibliography issues */}
                  <div className="flex flex-col gap-2 flex-1">
                    <h4 className="text-[11.5px] font-bold text-slate-500 uppercase tracking-wide">Found Discrepancies ({report.citationAudit?.incompleteOrSuspiciousCitations?.length || 0})</h4>
                    
                    {(!report.citationAudit?.incompleteOrSuspiciousCitations || report.citationAudit.incompleteOrSuspiciousCitations.length === 0) ? (
                      <div className="flex flex-col items-center justify-center text-center p-6 bg-emerald-50/30 border border-dashed border-emerald-250 border-emerald-200 rounded-xl h-full">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600 stroke-[1.5] mb-2" />
                        <p className="text-xs font-bold text-emerald-800">Perfect Bibliography Linkages</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-medium">All text citations resolve accurately to documented bibliography entries.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto">
                        {report.citationAudit.incompleteOrSuspiciousCitations.map((cit, idx) => (
                          <div key={idx} className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/35 hover:bg-amber-50/60 transition flex flex-col gap-1 leading-normal text-[11px]">
                            <p className="font-extrabold text-amber-900 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span>{cit.issueType === 'missing_from_bibliography' ? 'Citation Not Found in References' : 'Unreferenced Assertion'}</span>
                            </p>
                            <span className="text-slate-500 font-semibold">
                              <strong>Excerpt:</strong> "{cit.citationText}"
                            </span>
                            <span className="text-slate-600 leading-snug font-medium mt-0.5">
                              {cit.description}
                            </span>
                            <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded-md mt-1 italic leading-snug">
                              <strong>Suggest:</strong> {cit.suggestion}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Paragraph Scholar Commentary */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
                <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase flex items-center gap-1.5">
                  <BookOpenCheck className="w-4.5 h-4.5 text-indigo-600 font-normal shrink-0" /> Academic Compliance Executive Assessment
                </h3>
                <p className="text-slate-700 text-sm italic font-medium leading-relaxed font-serif text-justify bg-indigo-50/15 p-4 rounded-xl border border-slate-150">
                  {report.criticalAssessment}
                </p>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-slate-100 pt-4 mt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="p-1 bg-indigo-50 rounded text-indigo-600 shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs text-slate-500 font-bold">
                      Verified by <strong className="text-slate-700 font-extrabold">{engineUsed}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={() => {
                        copyText(text);
                      }}
                      className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-white active:bg-slate-50 shadow-2xs hover:border-slate-300 transition flex items-center gap-1.5"
                      id="btn-copy-manuscript"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? "Copied!" : "Copy Full Original Text"}</span>
                    </button>
                    <button
                      onClick={() => {
                        setReport(null);
                        setSelectedHighlight(null);
                      }}
                      className="px-3.5 py-1.5 bg-white border border-rose-200 text-rose-600 rounded-lg text-xs font-bold hover:bg-rose-50/50 shadow-2xs active:bg-rose-50 transition flex items-center gap-1.5"
                      id="btn-scan-another"
                    >
                      <Undo className="w-3.5 h-3.5" /> New Session
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* Corporate Footnotes and legal */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 ScholarlyGuard Inc. Designed for Academic Integrity in Research Publishing.</p>
          <div className="flex items-center gap-4">
            <a href="https://arxiv.org" target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 underline">arXiv Legal Portal</a>
            <span className="text-slate-300">|</span>
            <a href="https://pubmed.ncbi.nlm.nih.gov" target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 underline">PMC Compliance</a>
            <span className="text-slate-300">|</span>
            <a href="https://ieeexplore.ieee.org" target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 underline">IEEE Ethic Codes</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
