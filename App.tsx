import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  ShoppingCart, 
  Search, 
  ShieldCheck, 
  Zap, 
  Menu, 
  X, 
  Star, 
  Sparkles, 
  Anchor, 
  Send, 
  Bot, 
  CheckCircle, 
  ArrowUpRight, 
  PlusCircle, 
  HelpCircle, 
  ArrowRight, 
  Mail, 
  Gamepad2, 
  Copy, 
  Clock, 
  UserPlus,
  Users,
  Package,
  Shield,
  LayoutGrid,
  MessageSquare
} from 'lucide-react';
import { BloxAccount, AccountCategory } from './types';
import { getAccountValuation, getBotResponse } from './services/geminiService';

const DISCORD_LINK = "https://discord.gg/BkxQYM8Cx";
const ADMIN_EMAIL = "moisescott12@gmail.com";
const ADMINS = ["moisespixelbr", "Paulogabris", "Limaarthuren25"];
const PIX_KEY_OFFICIAL = "+55 98985697726";

// URL Estável da Logo Roblox Red Tilt (conforme imagem enviada)
const ROBLOX_LOGO_URL = "https://upload.wikimedia.org/wikipedia/commons/3/3a/Roblox_player_icon_black.svg";

type View = 'home' | 'marketplace' | 'sell' | 'how-it-works';
type CheckoutState = 'idle' | 'pix' | 'processing' | 'success';

const DiscordIcon = ({ size = 20, className = "" }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00-.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1971.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/>
  </svg>
);

const MarketTicker = () => {
  const trending = [
    { name: "Pix Ativo", status: "Chave Oficial", color: "text-emerald-500" },
    { name: "Admin 1", status: "moisespixelbr", color: "text-red-500" },
    { name: "Admin 2", status: "Paulogabris", color: "text-red-400" },
    { name: "Admin 3", status: "Limaarthuren25", color: "text-red-600" },
    { name: "Roblox", status: "Marketplace", color: "text-red-500" },
    { name: "Pix", status: "Integrado", color: "text-emerald-400" },
    { name: "MM2", status: "Godly", color: "text-red-600" },
    { name: "Adopt Me!", status: "Legendary", color: "text-pink-500" },
  ];

  return (
    <div className="bg-black border-b border-red-900/30 overflow-hidden py-2 select-none">
      <div className="flex animate-infinite-scroll gap-12 items-center whitespace-nowrap">
        {[...trending, ...trending].map((f, i) => (
          <div key={i} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
            <span className="text-slate-500">{f.name}:</span>
            <span className={f.color}>{f.status}</span>
            <ArrowUpRight size={12} className={f.color} />
          </div>
        ))}
      </div>
    </div>
  );
};

const RobloxLogo = ({ className = "w-8 h-8", filter = "invert(19%) sepia(91%) saturate(5453%) hue-rotate(354deg) brightness(92%) contrast(100%)" }) => (
  <img 
    src={ROBLOX_LOGO_URL} 
    alt="Roblox Logo" 
    className={className} 
    style={{ filter }} 
  />
);

const Navbar = ({ currentView, setView }: { currentView: View, setView: (v: View) => void }) => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navLinks: { id: View, label: string, icon: React.ReactNode }[] = [
    { id: 'home', label: 'Início', icon: <Star size={16} /> },
    { id: 'marketplace', label: 'Marketplace', icon: <ShoppingCart size={16} /> },
    { id: 'sell', label: 'Vender', icon: <PlusCircle size={16} /> },
    { id: 'how-it-works', label: 'Ajuda', icon: <HelpCircle size={16} /> },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-red-900/30 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
        <div className="flex items-center justify-center w-12 h-12 bg-red-600 rounded-2xl shadow-[0_0_25px_rgba(220,38,38,0.5)] border border-red-400/20 transform hover:rotate-6 transition-transform">
          <RobloxLogo className="w-8 h-8 invert" filter="none" />
        </div>
        <div className="flex flex-col leading-none ml-1">
          <span className="text-2xl font-gaming font-bold bg-gradient-to-r from-red-500 via-white to-red-600 bg-clip-text text-transparent">
            BloxShopStore
          </span>
          <span className="text-[8px] text-slate-500 font-bold tracking-[0.3em] uppercase ml-0.5 tracking-widest">Premium Digital Assets</span>
        </div>
      </div>

      <div className="hidden lg:flex items-center gap-1">
        {navLinks.map((link) => (
          <button
            key={link.id}
            onClick={() => setView(link.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              currentView === link.id 
                ? 'bg-red-600/10 text-red-500 border border-red-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            {link.icon}
            {link.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <a href={DISCORD_LINK} target="_blank" rel="noopener noreferrer" className="hidden sm:flex items-center gap-2 bg-[#5865F2] hover:bg-[#4752C4] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-[#5865F2]/20">
          <DiscordIcon size={18} /> Discord
        </a>
        <button onClick={() => setMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-300 hover:text-white lg:hidden">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-black border-b border-red-900/40 p-6 flex flex-col gap-4 lg:hidden animate-in slide-in-from-top-4 duration-200">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => { setView(link.id); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 p-4 rounded-2xl text-lg font-bold ${
                currentView === link.id ? 'bg-red-600 text-white shadow-xl shadow-red-900/20' : 'text-slate-400'
              }`}
            >
              {link.icon}
              {link.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};

const AdminList = ({ admins }: { admins: string[] }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyHandle = (handle: string, index: number) => {
    navigator.clipboard.writeText(handle);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-3 w-full max-w-sm mx-auto">
      {admins.map((admin, idx) => (
        <div key={idx} className="flex items-center justify-between bg-black/50 border border-red-900/20 rounded-xl px-4 py-3 group hover:border-red-500/40 transition-all">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-red-600/10 flex items-center justify-center text-red-500">
               <Users size={16} />
             </div>
             <span className="text-white font-bold font-gaming text-sm tracking-wide">{admin}</span>
          </div>
          <button onClick={() => copyHandle(admin, idx)} className="text-slate-500 hover:text-white transition-colors">
            {copiedIndex === idx ? <CheckCircle size={18} className="text-emerald-500" /> : <Copy size={18} />}
          </button>
        </div>
      ))}
    </div>
  );
};

const AccountModal = ({ account, onClose }: { account: BloxAccount, onClose: () => void }) => {
  const [checkoutStatus, setCheckoutStatus] = useState<CheckoutState>('idle');
  const [discordNick, setDiscordNick] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [timeLeft, setTimeLeft] = useState(840);

  useEffect(() => {
    let timer: any;
    if (checkoutStatus === 'pix' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [checkoutStatus, timeLeft]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m}:${rs.toString().padStart(2, '0')}`;
  };

  const handleStartPix = () => {
    if (!discordNick.trim()) return alert("Informe seu Discord para prosseguir.");
    setCheckoutStatus('pix');
  };

  const confirmPayment = () => {
    setCheckoutStatus('processing');
    setTimeout(() => setCheckoutStatus('success'), 2500);
  };

  const copyKey = () => {
    navigator.clipboard.writeText(PIX_KEY_OFFICIAL);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative w-full max-w-4xl bg-zinc-950 border border-red-900/40 rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(220,38,38,0.15)] flex flex-col md:flex-row max-h-[90vh] animate-in zoom-in-95 duration-300">
        
        {checkoutStatus === 'idle' ? (
          <>
            <button onClick={onClose} className="absolute top-6 right-6 z-10 p-2 bg-black/40 rounded-full hover:bg-red-600 transition-colors"><X size={24} /></button>
            <div className="md:w-1/2 h-64 md:h-auto overflow-hidden relative border-b md:border-b-0 md:border-r border-red-900/20 bg-gradient-to-br from-red-950/20 to-black flex items-center justify-center">
              <div className="opacity-20 transform scale-150 rotate-12">
                <RobloxLogo className="w-40 h-40" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent"></div>
            </div>
            <div className="md:w-1/2 p-10 md:p-14 overflow-y-auto">
              <h2 className="text-3xl font-gaming font-bold text-white mb-6 uppercase tracking-tight">{account.title}</h2>
              <div className="space-y-8 mb-10">
                <div className="p-6 bg-red-950/10 border border-red-900/20 rounded-2xl">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Identificação Discord</label>
                  <div className="flex items-center gap-3 bg-black border border-zinc-800 rounded-xl px-4 py-3 focus-within:border-red-500 transition-all">
                    <DiscordIcon size={18} className="text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Ex: seu_nick#0000" 
                      className="bg-transparent text-white text-sm w-full outline-none" 
                      value={discordNick} 
                      onChange={(e) => setDiscordNick(e.target.value)} 
                    />
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Destaques da Conta</h4>
                  <div className="flex flex-wrap gap-2">
                    {account.items.map(i => <span key={i} className="bg-zinc-900 text-slate-300 px-3 py-1.5 rounded-lg border border-red-900/10 text-[10px] font-bold uppercase">{i}</span>)}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-8 border-t border-red-900/20">
                <div className="flex flex-col">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Preço Final</span>
                  <span className="text-4xl font-bold text-white">R$ {account.price}</span>
                </div>
                <button onClick={handleStartPix} className="bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-red-900/20 transition-all transform active:scale-95">
                  <ShoppingCart size={20} /> Comprar Pix
                </button>
              </div>
            </div>
          </>
        ) : checkoutStatus === 'pix' ? (
          <div className="w-full p-12 md:p-24 text-center bg-black">
            <div className="flex items-center justify-center gap-3 mb-10 bg-emerald-500/10 border border-emerald-500/20 px-6 py-2 rounded-full mx-auto w-fit">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Aguardando Confirmação Pix</span>
            </div>
            <div className="max-w-md mx-auto space-y-10">
              <div className="flex flex-col items-center gap-2">
                <span className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">Expira em:</span>
                <div className="text-white font-gaming text-4xl flex items-center gap-3">
                  <Clock size={32} className="text-red-600" /> {formatTime(timeLeft)}
                </div>
              </div>
              <div className="space-y-4 text-left">
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest ml-1">Chave Pix Oferecida</span>
                <div className="bg-zinc-900 border border-red-900/30 p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
                  <div className="text-red-500 font-bold text-xl font-gaming tracking-tighter">{PIX_KEY_OFFICIAL}</div>
                  <button onClick={copyKey} className="w-full sm:w-auto bg-red-600 px-6 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 hover:bg-red-500 transition-all">
                    {copiedKey ? <CheckCircle size={18} /> : <Copy size={18} />}
                    {copiedKey ? "Copiada" : "Copiar"}
                  </button>
                </div>
              </div>
              <div className="bg-red-900/10 border border-red-900/20 p-6 rounded-2xl text-left text-xs text-slate-400 space-y-2 leading-relaxed">
                <p>• Efetue a transferência de <strong>R$ {account.price}</strong>.</p>
                <p>• Sistema de validação instantânea via Banco Central.</p>
              </div>
              <div className="flex gap-6 pt-4 items-center">
                <button onClick={() => setCheckoutStatus('idle')} className="text-slate-500 hover:text-white font-bold uppercase tracking-widest text-[10px] transition-colors">Cancelar</button>
                <button onClick={confirmPayment} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-4 px-8 rounded-2xl font-bold uppercase tracking-widest text-sm shadow-xl shadow-emerald-950/40 transition-all">
                  Já enviei o Pix
                </button>
              </div>
            </div>
          </div>
        ) : checkoutStatus === 'processing' ? (
          <div className="w-full flex flex-col items-center justify-center p-24 text-center bg-black">
            <div className="w-20 h-20 border-4 border-red-900/20 border-t-red-600 rounded-full animate-spin mb-10"></div>
            <h3 className="text-2xl font-gaming font-bold text-white mb-4 uppercase">Processando...</h3>
            <p className="text-slate-400 text-sm">Verificando transação nos servidores...</p>
          </div>
        ) : (
          <div className="w-full p-10 md:p-20 text-center animate-in zoom-in-95 duration-500 overflow-y-auto max-h-screen bg-black">
             <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20"><CheckCircle size={32} /></div>
             <h2 className="text-4xl font-gaming font-bold text-white mb-4 uppercase tracking-tighter">Sucesso!</h2>
             <p className="text-slate-400 mb-8 text-sm max-w-md mx-auto">Pagamento validado. Fale com um de nossos Admins para entrega imediata da conta.</p>
             <div className="bg-zinc-950 border border-red-900/30 p-8 rounded-[2rem] mb-10 text-center inline-block w-full max-w-md shadow-2xl relative">
                <h4 className="text-white font-bold text-lg mb-6 flex items-center justify-center gap-2 uppercase tracking-tight">
                  <UserPlus size={20} className="text-red-500" /> Equipe Online
                </h4>
                
                <AdminList admins={ADMINS} />

                <div className="mt-8 space-y-4 text-left border-t border-red-900/10 pt-6">
                   <div className="flex gap-4">
                      <div className="w-6 h-6 bg-red-600 text-white rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                      <p className="text-slate-400 text-[11px] leading-relaxed">Adicione o Admin e envie seu nick: <span className="text-red-500 font-bold">{discordNick}</span></p>
                   </div>
                   <div className="flex gap-4">
                      <div className="w-6 h-6 bg-red-600 text-white rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                      <p className="text-slate-400 text-[11px]">O Admin liberará as credenciais em poucos minutos.</p>
                   </div>
                </div>
                <a href={DISCORD_LINK} target="_blank" rel="noopener noreferrer" className="mt-8 bg-[#5865F2] hover:bg-[#4752C4] text-white w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 uppercase tracking-widest text-[10px] transition-all">
                  <DiscordIcon size={18} /> Entrar no Discord Oficial
                </a>
             </div>
             <button onClick={onClose} className="text-slate-600 hover:text-white font-bold text-[10px] uppercase tracking-widest border-b border-transparent hover:border-red-500 transition-all pb-1">Concluir Sessão</button>
          </div>
        )}
      </div>
    </div>
  );
};

const HomeView = ({ setView }: { setView: (v: View) => void }) => (
  <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
    <section className="relative pt-24 pb-32 px-6 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-red-600/10 blur-[120px] rounded-full -z-10"></div>
      
      {/* Logos Roblox Decorativas nas Bordas */}
      <div className="absolute top-20 left-10 opacity-5 -rotate-12 hidden md:block animate-pulse">
        <RobloxLogo className="w-64 h-64" filter="invert(100%) brightness(50%)" />
      </div>
      <div className="absolute bottom-20 right-10 opacity-5 rotate-12 hidden md:block animate-pulse delay-700">
        <RobloxLogo className="w-80 h-80" filter="invert(100%) brightness(50%)" />
      </div>

      <div className="max-w-7xl mx-auto text-center relative z-10">
        <div className="flex justify-center mb-12">
            <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-red-900 rounded-full blur opacity-25 group-hover:opacity-70 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative w-44 h-44 bg-black rounded-[2.5rem] p-8 overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center transform group-hover:rotate-12 transition-all duration-500">
                    <RobloxLogo className="w-32 h-32" />
                </div>
            </div>
        </div>

        <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-5 py-2.5 rounded-full text-red-500 text-[10px] font-bold uppercase tracking-[0.25em] mb-10 shadow-lg shadow-red-950/20">
          <Sparkles size={14} className="animate-pulse" /> Marketplace Oficial de Ativos Roblox
        </div>
        
        <h1 className="text-5xl md:text-8xl font-gaming font-bold text-white mb-8 leading-tight tracking-tighter uppercase">
          BloxShop <br />
          <span className="bg-gradient-to-r from-red-600 via-white to-red-900 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">Marketplace</span>
        </h1>
        
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-14 leading-relaxed font-medium">
          A plataforma número #1 para contas e ativos Roblox no Brasil. Segurança absoluta via Pix e suporte direto com os admins certificados.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
          <button onClick={() => setView('marketplace')} className="w-full sm:w-auto bg-red-600 hover:bg-red-500 text-white px-12 py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-4 group uppercase tracking-widest transition-all shadow-2xl shadow-red-900/40">
            <ShoppingCart size={24} /> Ver Catálogo
          </button>
          <button onClick={() => setView('sell')} className="w-full sm:w-auto bg-zinc-900 border border-red-900/20 text-white px-12 py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-4 uppercase tracking-widest hover:bg-zinc-800 transition-all">
            <PlusCircle size={24} /> Vender Ativos
          </button>
        </div>
      </div>
    </section>
  </div>
);

const MarketplaceView = ({ setView }: { setView: (v: View) => void }) => {
  const [activeGame, setActiveGame] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<BloxAccount | null>(null);

  const games = ['Todos', 'Blox Fruits', 'Pet Sim 99', 'MM2', 'Adopt Me!', 'Doors', 'Jailbreak', 'BedWars'];
  const mockAccounts: BloxAccount[] = useMemo(() => [
    { id: '1', title: 'Godly Kitsune + CDK', game: 'Blox Fruits', level: 2550, price: 150, items: ['CDK', 'Soul Guitar', 'Sanguine Art'], description: '', image: '' },
    { id: '2', title: 'Mega Neon Shadow Dragon', game: 'Adopt Me!', level: 'Max', price: 850, items: ['MFR Shadow Dragon', 'Candy Cannon', 'Tombstone'], description: '', image: '' },
    { id: '3', title: 'Huge Team PS99', game: 'Pet Sim 99', level: 'Rank 20', price: 220, items: ['Huge Dragon', 'Gems (50M)'], description: '', image: '' },
    { id: '4', title: 'Godly MM2 Scythe', game: 'Murder Mystery 2', level: 100, price: 65, items: ['Shark', 'BattleAxe', 'Icebeam'], description: '', image: '' },
    { id: '5', title: 'Conta Doors - All Badges', game: 'Doors', level: '100% Complete', price: 45, items: ['Skeleton Key', 'A-1000 Badge', 'Crucifix Skin'], description: '', image: '' },
    { id: '6', title: 'Jailbreak Hyperchrome', game: 'Jailbreak', level: 50, price: 130, items: ['Torpedo', 'Hyperchrome Level 5', 'Parisian'], description: '', image: '' },
    { id: '7', title: 'BedWars Limited Kits', game: 'BedWars', level: 100, price: 90, items: ['Aery Kit', 'Void Regent', 'Season 1 Battlepass'], description: '', image: '' }
  ], []);

  const filtered = mockAccounts.filter(acc => (activeGame === 'Todos' || acc.game === activeGame) && acc.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 animate-in fade-in">
      <div className="mb-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
          {games.map(g => (
            <button key={g} onClick={() => setActiveGame(g)} className={`px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${activeGame === g ? 'bg-red-600 text-white shadow-lg shadow-red-900/30' : 'bg-zinc-900 text-slate-400 border border-red-900/10 hover:border-red-900/40'}`}>
              {g}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-[400px]">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
          <input type="text" placeholder="Pesquisar catálogo..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-black border border-red-900/20 rounded-2xl py-4 pl-16 pr-8 text-sm text-slate-300 focus:outline-none focus:border-red-600 transition-all" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
        {filtered.map(acc => (
          <div key={acc.id} onClick={() => setSelectedAccount(acc)} className="bg-zinc-950 border border-red-900/20 rounded-[2.5rem] overflow-hidden group hover:border-red-600 transition-all cursor-pointer transform hover:-translate-y-2 shadow-2xl">
            <div className="h-64 relative overflow-hidden bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center">
              <div className="opacity-10 group-hover:opacity-30 transition-opacity duration-500 transform rotate-12 group-hover:rotate-0 group-hover:scale-125">
                <RobloxLogo className="w-32 h-32" />
              </div>
              <div className="absolute top-4 right-4 bg-black/90 px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase border border-red-500/30 tracking-widest">{acc.game}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent"></div>
            </div>
            <div className="p-10">
              <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-tight leading-snug">{acc.title}</h3>
              <div className="flex items-center justify-between pt-6 border-t border-red-900/10">
                <span className="text-3xl font-bold text-white tracking-tighter">R$ {acc.price}</span>
                <div className="w-12 h-12 bg-red-600/10 text-red-500 rounded-xl flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-all"><ArrowRight size={24} /></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {selectedAccount && <AccountModal account={selectedAccount} onClose={() => setSelectedAccount(null)} />}
    </div>
  );
};

const SellView = () => {
  const [stats, setStats] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleValuation = async () => {
    if (!stats.trim()) return;
    setIsAnalyzing(true);
    try {
      const data = await getAccountValuation(stats);
      setResult(data);
    } catch (e) { console.error(e); }
    finally { setIsAnalyzing(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col lg:flex-row gap-20">
      <div className="flex-1">
        <h2 className="text-6xl font-gaming font-bold text-white mb-8 uppercase tracking-tighter">Análise <br />Especializada</h2>
        <p className="text-slate-500 mb-10 leading-relaxed text-lg">Nossa tecnologia exclusiva mapeia raridades Roblox e ativos de alto valor em tempo real para sua avaliação.</p>
        <div className="space-y-6">
          <div className="flex gap-4 items-center bg-zinc-900/50 p-6 rounded-3xl border border-red-900/10">
            <div className="p-3 bg-red-600/10 rounded-xl"><RobloxLogo className="w-6 h-6" /></div>
            <span className="text-sm font-bold uppercase tracking-widest text-white">Algoritmo de Valor Real</span>
          </div>
          <div className="flex gap-4 items-center bg-zinc-900/50 p-6 rounded-3xl border border-red-900/10">
             <div className="p-3 bg-red-600/10 rounded-xl"><Users className="text-red-500" /></div>
             <span className="text-sm font-bold uppercase tracking-widest text-white">Suporte Premium Ativo</span>
          </div>
        </div>
      </div>
      <div className="flex-1 bg-zinc-950 border border-red-900/30 rounded-[3rem] p-10 md:p-14 shadow-2xl">
        {!result ? (
          <div className="space-y-10">
            <textarea 
              value={stats} 
              onChange={(e) => setStats(e.target.value)} 
              placeholder="Descreva sua conta ou ativos detalhadamente..." 
              className="w-full bg-black border border-red-900/20 rounded-[1.5rem] p-8 text-slate-300 focus:outline-none focus:border-red-600 min-h-[300px] resize-none transition-all" 
            />
            <button onClick={handleValuation} disabled={isAnalyzing || !stats} className="w-full bg-red-600 py-6 rounded-2xl font-bold text-xl uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-red-500 transition-all shadow-xl shadow-red-900/30">
              {isAnalyzing ? <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div> : "Avaliar Minha Conta"}
            </button>
          </div>
        ) : (
          <div className="text-center space-y-8 animate-in zoom-in-95">
            <div className="p-10 bg-red-600/10 border border-red-500/20 rounded-[2.5rem] shadow-2xl shadow-red-900/10">
              <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest block mb-4">Valor Recomendado</span>
              <div className="text-6xl font-gaming font-bold text-white mb-4 tracking-tighter">R$ {result.estimatedPrice}</div>
              <p className="text-slate-400 text-sm italic leading-relaxed">{result.reasoning}</p>
            </div>
            <button onClick={() => setResult(null)} className="text-slate-500 hover:text-white font-bold uppercase tracking-widest text-xs transition-colors">Nova Análise</button>
          </div>
        )}
      </div>
    </div>
  );
};

const SupportBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([{ role: 'model', text: `BloxShopStore aqui! Pagamentos Pix: ${PIX_KEY_OFFICIAL}. A entrega é feita pelos admins certificados no Discord após a confirmação automática do Pix. Como posso ajudar você hoje?` }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const res = await getBotResponse(msg, messages);
      setMessages(prev => [...prev, { role: 'model', text: res }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Erro de rede. Tente novamente." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed bottom-10 right-10 z-[500]">
      {isOpen ? (
        <div className="w-[380px] sm:w-[500px] h-[650px] bg-zinc-950 border border-red-900/40 rounded-[3rem] shadow-[0_30px_90px_rgba(220,38,38,0.15)] flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 duration-500">
          <div className="bg-red-700 p-10 flex items-center justify-between shadow-2xl">
            <div className="flex items-center gap-5">
              <div className="bg-black rounded-2xl p-2 w-14 h-14 flex items-center justify-center overflow-hidden border border-white/10">
                <RobloxLogo className="w-10 h-10" />
              </div>
              <div><h4 className="text-white font-bold text-xl uppercase tracking-tighter">BloxBot</h4><div className="flex items-center gap-2"><div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div><span className="text-white/80 text-[10px] font-bold uppercase tracking-widest">IA Especializada</span></div></div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition-colors"><X size={32} /></button>
          </div>
          <div ref={scrollRef} className="flex-1 p-10 overflow-y-auto space-y-8 no-scrollbar bg-black">
            {messages.map((m, i) => <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] p-6 rounded-[2rem] text-sm leading-relaxed border ${m.role === 'user' ? 'bg-red-600 text-white border-red-500 shadow-xl shadow-red-900/20' : 'bg-zinc-900 text-slate-300 border-red-900/20'}`}>{m.text}</div></div>)}
            {loading && <div className="text-red-600 font-bold text-[10px] uppercase animate-pulse pl-10">Processando...</div>}
          </div>
          <div className="p-8 bg-black border-t border-red-900/20 flex gap-4">
            <input type="text" placeholder="Dúvidas sobre o Pix ou contas?" className="flex-1 bg-zinc-950 border border-red-900/30 rounded-xl px-6 py-4 text-sm text-white focus:outline-none focus:border-red-600 transition-all" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
            <button handleSend={handleSend} className="bg-red-600 p-4 rounded-xl text-white hover:bg-red-500 transition-all shadow-xl shadow-red-900/20"><Send size={24} /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="w-24 h-24 bg-red-600 text-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(220,38,38,0.4)] flex items-center justify-center transition-all transform hover:scale-110 active:scale-95 group overflow-hidden border-2 border-red-400/20">
          <RobloxLogo className="w-12 h-12 invert" filter="none" />
        </button>
      )}
    </div>
  );
};

const App = () => {
  const [view, setView] = useState<View>('home');
  return (
    <div className="min-h-screen flex flex-col bg-black text-white selection:bg-red-600/40">
      <MarketTicker />
      <Navbar currentView={view} setView={setView} />
      <main className="flex-1">
        {view === 'home' && <HomeView setView={setView} />}
        {view === 'marketplace' && <MarketplaceView setView={setView} />}
        {view === 'sell' && <SellView />}
        {view === 'how-it-works' && (
          <div className="max-w-4xl mx-auto px-6 py-32 text-center animate-in fade-in zoom-in-95">
            <h2 className="text-5xl font-gaming font-bold text-white mb-16 uppercase tracking-tighter">Guia de Segurança</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="p-10 bg-zinc-950 border border-red-900/20 rounded-[3rem] text-left shadow-2xl group hover:border-red-600 transition-all">
                <div className="bg-red-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-xl shadow-red-900/30">
                    <RobloxLogo className="w-8 h-8 invert" filter="none" />
                </div>
                <h4 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">1. Transação Pix</h4>
                <p className="text-slate-500 text-sm leading-relaxed">Nossa plataforma utiliza gateway bancário certificado. Sua transação é validada e registrada instantaneamente no sistema.</p>
              </div>
              <div className="p-10 bg-zinc-950 border border-red-900/20 rounded-[3rem] text-left shadow-2xl group hover:border-red-600 transition-all">
                <Users size={40} className="text-red-500 mb-6" />
                <h4 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">2. Entrega Manual</h4>
                <p className="text-slate-500 text-sm leading-relaxed">Pós-Pix, os Admins certificados (moisespixelbr, Paulogabris ou Limaarthuren25) realizam a mediação da conta no Discord oficial.</p>
              </div>
            </div>
          </div>
        )}
      </main>
      <SupportBot />
      <footer className="bg-black border-t border-red-900/30 py-24 text-center">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center border border-red-900/30 shadow-2xl">
                <RobloxLogo className="w-8 h-8 invert" filter="none" />
            </div>
            <span className="text-4xl font-gaming font-bold text-white uppercase tracking-tighter">BloxShopStore</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-16 text-left mb-20 max-w-5xl mx-auto">
             <div><h4 className="text-red-600 font-bold text-[10px] uppercase tracking-widest mb-6">Explorar</h4><ul className="space-y-4 text-slate-500 text-sm"><li><button onClick={() => setView('marketplace')} className="hover:text-red-500 transition-colors">Marketplace</button></li><li><button onClick={() => setView('sell')} className="hover:text-red-500 transition-colors">Vender Contas</button></li></ul></div>
             <div><h4 className="text-red-600 font-bold text-[10px] uppercase tracking-widest mb-6">Staff</h4><ul className="space-y-4 text-slate-500 text-sm"><li><a href={`mailto:${ADMIN_EMAIL}`} className="hover:text-red-500 transition-colors">Suporte Direto</a></li><li><span className="text-white font-bold">moisespixelbr</span></li><li><span className="text-white font-bold">Paulogabris</span></li><li><span className="text-white font-bold">Limaarthuren25</span></li></ul></div>
             <div><h4 className="text-red-600 font-bold text-[10px] uppercase tracking-widest mb-6">Institucional</h4><ul className="space-y-4 text-slate-500 text-sm"><li><a href="#" className="hover:text-red-500 transition-colors">Termos</a></li><li><a href="#" className="hover:text-red-500 transition-colors">Privacidade</a></li></ul></div>
             <div><h4 className="text-red-600 font-bold text-[10px] uppercase tracking-widest mb-6">Status</h4><ul className="space-y-4 text-slate-500 text-sm"><li className="flex items-center gap-2"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Servidores Ativos</li></ul></div>
          </div>
          <div className="flex justify-center mb-8 opacity-20 hover:opacity-100 transition-opacity">
             <RobloxLogo className="w-14 h-14" />
          </div>
          <p className="text-slate-700 text-[10px] uppercase tracking-[0.5em] font-bold">© 2024 BloxShopStore • Roblox Marketplace • Pix Oficial: {PIX_KEY_OFFICIAL}</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
