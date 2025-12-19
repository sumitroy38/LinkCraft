import React, { useState, useEffect } from 'react';
import { 
  Link2, 
  Copy, 
  History, 
  Trash2, 
  Download, 
  CheckCircle2,
  Search,
  Sparkles,
  Hexagon,
  ShieldCheck,
  Zap,
  ExternalLink,
  PlusCircle,
  LayoutDashboard,
  RefreshCw,
  Monitor,
  Play
} from 'lucide-react';
import QRCode from 'qrcode';
import { analyzeLink } from './services/linkService';
import { ShortenedLink } from './types';

const LogoMark: React.FC = () => (
  <div className="relative flex items-center justify-center group animate-float">
    <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-0 group-hover:opacity-40 transition-all duration-1000 rounded-full scale-150"></div>
    <div className="relative w-12 h-12 flex items-center justify-center">
      <Hexagon className="w-full h-full text-white fill-white transition-all duration-700 group-hover:rotate-[120deg]" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Link2 className="w-5 h-5 text-emerald-500 transform -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [urlInput, setUrlInput] = useState('');
  const [links, setLinks] = useState<ShortenedLink[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'shorten' | 'history'>('shorten');
  const [redirectingTo, setRedirectingTo] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<ShortenedLink | null>(null);

  useEffect(() => {
    const handleRedirect = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/r/')) {
        try {
          const encodedUrl = hash.replace('#/r/', '');
          const decodedUrl = decodeURIComponent(atob(encodedUrl));
          new URL(decodedUrl);
          setRedirectingTo(decodedUrl);
          setTimeout(() => {
            window.location.replace(decodedUrl);
          }, 1500);
        } catch (e) {
          window.location.hash = '';
        }
      }
    };
    handleRedirect();
    window.addEventListener('hashchange', handleRedirect);
    return () => window.removeEventListener('hashchange', handleRedirect);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('linkcraft_history');
    if (saved) setLinks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('linkcraft_history', JSON.stringify(links));
  }, [links]);

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    let targetUrl = urlInput.trim();
    if (!/^https?:\/\//i.test(targetUrl)) targetUrl = `https://${targetUrl}`;

    try { new URL(targetUrl); } catch { return; }

    setIsLoading(true);
    setLastCreated(null);

    const baseUrl = window.location.origin + window.location.pathname;
    const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const encoded = btoa(encodeURIComponent(targetUrl));
    const functionalShortUrl = `${cleanBase}#/r/${encoded}`;

    const qrData = await QRCode.toDataURL(targetUrl, {
      width: 1024,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    });

    const analysis = await analyzeLink(targetUrl);

    const newLink: ShortenedLink = {
      id: Math.random().toString(36).substring(2, 8),
      originalUrl: targetUrl,
      shortUrl: functionalShortUrl,
      qrCodeData: qrData,
      createdAt: Date.now(),
      title: analysis.title,
      description: analysis.description
    };

    setLinks([newLink, ...links]);
    setLastCreated(newLink);
    setUrlInput('');
    setIsLoading(false);
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopyStatus(id);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  if (redirectingTo) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-1000">
        <div className="mb-12 scale-150"><LogoMark /></div>
        <h2 className="text-4xl font-black text-white mb-2 tracking-tight uppercase italic">Secure Handshake</h2>
        <p className="text-slate-400 mb-10 font-medium tracking-widest animate-pulse">Relaying to target destination...</p>
        <div className="glass-card p-10 rounded-[3rem] max-w-lg w-full border-emerald-500/20">
           <p className="text-emerald-400 font-bold break-all text-sm leading-relaxed font-mono">{redirectingTo}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 glass-effect h-24 flex items-center border-b border-white/5">
        <div className="max-w-7xl mx-auto w-full px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => setActiveTab('shorten')}>
            <LogoMark />
            <div>
              <span className="text-2xl font-black tracking-tighter logo-shine italic uppercase block leading-none">LinkCraft</span>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mt-1 block">Audit Architecture</span>
            </div>
          </div>
          <nav className="flex space-x-2 bg-white/5 p-1.5 rounded-2xl border border-white/5">
            <button 
              onClick={() => setActiveTab('shorten')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === 'shorten' ? 'bg-white text-slate-900 shadow-xl scale-105' : 'text-slate-400 hover:text-white'}`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>CRAFT</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === 'history' ? 'bg-white text-slate-900 shadow-xl scale-105' : 'text-slate-400 hover:text-white'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>COLLECTION</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-20">
        {activeTab === 'shorten' && (
          <div className="max-w-4xl mx-auto space-y-24 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <div className="text-center space-y-8">
              <div className="inline-flex items-center space-x-3 px-5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-2">
                <Monitor className="w-4 h-4 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Processing Active</span>
              </div>
              <h2 className="text-7xl md:text-8xl font-black tracking-tighter text-white leading-[0.85] uppercase italic">
                Smarter Links, <br/> <span className="logo-shine">Redefined.</span>
              </h2>
              <p className="text-xl text-slate-400 font-medium max-w-xl mx-auto leading-relaxed">The professional standard for URL orchestration and security auditing.</p>
            </div>

            <div className="aurora-border-container">
              <div className="island-inner p-3">
                <form onSubmit={handleShorten} className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-grow">
                    <div className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500">
                      {isLoading ? <RefreshCw className="w-7 h-7 animate-spin text-emerald-400" /> : <Search className="w-7 h-7" />}
                    </div>
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Paste target URL..."
                      className="w-full pl-20 pr-8 py-9 rounded-[1.8rem] border-none focus:ring-0 text-2xl font-black text-white placeholder:text-slate-700 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading || !urlInput}
                    className="bg-emerald-500 text-slate-900 font-black py-9 px-14 rounded-[1.8rem] hover:bg-emerald-400 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-4 shadow-[0_20px_50px_rgba(16,185,129,0.3)] group/btn"
                  >
                    <Sparkles className={`w-7 h-7 ${isLoading ? 'animate-pulse' : 'group-hover/btn:rotate-12 transition-transform'}`} />
                    <span className="text-xl uppercase tracking-tighter">Process</span>
                  </button>
                </form>
              </div>
            </div>

            {lastCreated && (
              <div className="animate-in fade-in zoom-in-95 duration-700">
                <div className="glass-card rounded-[3.5rem] p-12 space-y-10 border-emerald-500/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-emerald-400 font-black text-sm uppercase tracking-[0.3em]">
                      <Zap className="w-5 h-5" />
                      <span>Audit Complete</span>
                    </div>
                    <button onClick={() => setLastCreated(null)} className="text-slate-500 hover:text-white font-bold text-xs uppercase tracking-widest transition-colors">Dismiss</button>
                  </div>
                  
                  <div className="flex flex-col lg:flex-row gap-16 items-center">
                    <div className="w-52 h-52 bg-white rounded-[3rem] p-6 shadow-2xl shrink-0 group/qr cursor-pointer transition-transform duration-700 hover:scale-105">
                      <img src={lastCreated.qrCodeData} alt="QR" className="w-full h-full mix-blend-multiply" />
                    </div>
                    
                    <div className="flex-grow min-w-0 space-y-8">
                      <div>
                        <h4 className="font-black text-white text-4xl truncate tracking-tight mb-3 leading-tight uppercase italic">{lastCreated.title}</h4>
                        <p className="text-slate-400 text-sm truncate font-medium max-w-lg opacity-60">{lastCreated.originalUrl}</p>
                      </div>

                      <div className="bg-white/5 p-7 rounded-[2.2rem] border border-white/10 flex items-center justify-between group/path hover:border-emerald-500/40 transition-all">
                        <span className="text-emerald-400 font-black text-2xl flex-grow truncate pr-6 font-mono">{lastCreated.shortUrl}</span>
                        <button 
                          onClick={() => copyToClipboard(lastCreated.shortUrl, 'last')}
                          className={`p-5 rounded-2xl transition-all duration-500 ${copyStatus === 'last' ? 'bg-emerald-500 text-slate-900 scale-110 shadow-2xl' : 'hover:bg-white/10 text-slate-500 hover:text-white'}`}
                        >
                          {copyStatus === 'last' ? <CheckCircle2 className="w-7 h-7" /> : <Copy className="w-7 h-7" />}
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-5">
                        <button 
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = lastCreated.qrCodeData;
                            link.download = `QR-LinkCraft.png`;
                            link.click();
                          }}
                          className="flex-1 bg-white text-slate-900 py-6 rounded-2xl text-xs font-black hover:bg-slate-200 transition-all active:scale-95 shadow-xl flex items-center justify-center space-x-3 uppercase tracking-widest"
                        >
                          <Download className="w-5 h-5" />
                          <span>EXPORT PNG</span>
                        </button>
                        <a 
                          href={lastCreated.shortUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 py-6 rounded-2xl text-xs font-black hover:bg-emerald-500/20 transition-all active:scale-95 flex items-center justify-center space-x-3 uppercase tracking-widest"
                        >
                          <ExternalLink className="w-5 h-5" />
                          <span>DEPLOY LINK</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-16 animate-in fade-in duration-700">
            <div className="flex items-center justify-between border-b border-white/5 pb-10">
              <div>
                <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic">Vault</h2>
                <p className="text-slate-500 font-medium text-xl mt-2">Historical records & generated assets.</p>
              </div>
              {links.length > 0 && (
                <button 
                  onClick={() => { if(confirm('Purge local database?')) setLinks([]); }}
                  className="px-10 py-5 text-[10px] font-black text-slate-500 hover:text-red-400 border border-white/10 rounded-2xl hover:bg-red-500/10 transition-all uppercase tracking-[0.3em]"
                >
                  Purge Records
                </button>
              )}
            </div>

            {links.length === 0 ? (
              <div className="text-center py-48 glass-card rounded-[5rem] border-dashed border-white/5 flex flex-col items-center animate-in zoom-in-95 duration-1000">
                <div className="bg-white/5 p-10 rounded-full mb-10 border border-white/5">
                  <History className="w-20 h-20 text-slate-800" />
                </div>
                <p className="text-slate-600 font-black text-xs uppercase tracking-[0.5em] mb-12">The vault is currently empty</p>
                <button 
                  onClick={() => setActiveTab('shorten')}
                  className="px-12 py-6 bg-white text-slate-900 font-black rounded-2xl text-xs flex items-center space-x-4 hover:scale-105 active:scale-95 transition-all shadow-2xl uppercase tracking-widest"
                >
                  <PlusCircle className="w-6 h-6" />
                  <span>CRAFT FIRST LINK</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {links.map((link) => (
                  <BentoCard 
                    key={link.id} 
                    link={link} 
                    onCopy={copyToClipboard} 
                    copyStatus={copyStatus === link.id} 
                    onDelete={(id) => setLinks(links.filter(l => l.id !== id))} 
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-32 text-center border-t border-white/5 mt-40">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-center space-x-5 opacity-20 mb-10">
            <LogoMark />
            <span className="font-black italic uppercase tracking-tighter text-2xl text-white">LinkCraft</span>
          </div>
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.7em] leading-loose">
            High-Performance Routing • Secure Encryption • Neural Logic • Built 2024
          </p>
        </div>
      </footer>
    </div>
  );
};

interface BentoCardProps {
  link: ShortenedLink;
  onCopy: (text: string, id: string) => void;
  copyStatus: boolean;
  onDelete: (id: string) => void;
}

const BentoCard: React.FC<BentoCardProps> = ({ link, onCopy, copyStatus, onDelete }) => {
  return (
    <div className="glass-card rounded-[3.5rem] p-12 flex flex-col justify-between space-y-12 group/card relative overflow-hidden">
      <div className="flex items-start justify-between gap-10">
        <div className="min-w-0 flex-grow">
          <div className="flex items-center space-x-4 mb-5">
            <span className="text-[10px] font-black bg-emerald-500 text-slate-900 px-4 py-1.5 rounded-full uppercase tracking-widest">
              {new Date(link.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
            <ShieldCheck className="w-5 h-5 text-emerald-500 opacity-40" />
          </div>
          <h3 className="text-3xl font-black text-white truncate leading-tight mb-3 group-hover/card:text-emerald-400 transition-colors duration-500 tracking-tight uppercase italic">{link.title || 'Dynamic Asset'}</h3>
          <p className="text-slate-500 text-sm font-medium truncate leading-relaxed">{link.originalUrl}</p>
        </div>
        <div className="w-28 h-28 bg-white rounded-[2.5rem] p-4 shrink-0 shadow-2xl group-hover/card:scale-110 group-hover/card:-rotate-3 transition-all duration-700">
          <img src={link.qrCodeData} alt="QR" className="w-full h-full mix-blend-multiply" />
        </div>
      </div>

      <div className="bg-white/5 p-7 rounded-[2rem] flex items-center justify-between group/path border border-white/5 hover:border-emerald-500/30 transition-all duration-500">
        <span className="text-emerald-400 font-black text-xl truncate pr-6 font-mono">{link.shortUrl}</span>
        <button 
          onClick={() => onCopy(link.shortUrl, link.id)}
          className={`p-4 rounded-xl transition-all duration-500 ${copyStatus ? 'bg-emerald-500 text-slate-900 scale-110 shadow-2xl' : 'text-slate-600 hover:text-white'}`}
        >
          {copyStatus ? <CheckCircle2 className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
        </button>
      </div>

      <div className="flex items-center justify-between pt-10 border-t border-white/5">
        <div className="flex space-x-4">
          <button 
            onClick={() => {
              const linkElem = document.createElement('a');
              linkElem.href = link.qrCodeData;
              linkElem.download = `QR-${link.id}.png`;
              linkElem.click();
            }}
            className="px-8 py-5 bg-white/5 border border-white/10 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-all active:scale-95 flex items-center space-x-3"
          >
            <Download className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Asset</span>
          </button>
          <a 
            href={link.shortUrl} 
            target="_blank" 
            rel="noreferrer"
            className="p-5 bg-white text-slate-900 rounded-2xl hover:bg-emerald-400 transition-all shadow-2xl active:scale-95"
          >
            <Play className="w-6 h-6" />
          </a>
        </div>
        <button 
          onClick={() => onDelete(link.id)}
          className="p-5 text-slate-700 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all duration-300"
        >
          <Trash2 className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default App;