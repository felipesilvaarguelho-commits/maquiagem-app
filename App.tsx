
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  Search, 
  MessageCircle, 
  X, 
  Heart,
  Home as HomeIcon,
  LayoutGrid,
  CheckCircle2,
  Lock,
  ArrowRight,
  Star,
  ShoppingBag,
  Zap,
  Phone,
  Droplets,
  MapPin,
  Palette,
  User as UserIcon,
  Award,
  Camera,
  Edit3,
  Info,
  Trophy,
  DollarSign,
  Plane,
  TrendingUp
} from 'lucide-react';
import { MAKEUP_LOOKS, DAILY_TIPS, STYLE_GUIDES, SOPHIA_BIO } from './constants';
import { MakeupLook, StyleGuide, AppTab, ChatMessage } from './types';
import { askSophia } from './geminiService';

const RunningBorderButton = ({ onClick, children, className = "" }: { onClick: () => void, children: React.ReactNode, className?: string }) => (
  <button 
    onClick={onClick} 
    className={`running-border btn-interact ${className}`}
  >
    <div className="running-border-inner">
      {children}
    </div>
  </button>
);

const ThematicInfoBox = () => (
  <div className="running-border-thematic my-6 animate-in zoom-in duration-500">
    <div className="running-border-inner p-5 flex items-start gap-4">
      <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center shrink-0">
        <Info className="text-green-500" size={20} />
      </div>
      <div>
        <h4 className="text-xs font-tech font-bold text-green-500 uppercase tracking-widest mb-1">Personalização Temática</h4>
        <p className="text-[11px] text-white/70 leading-relaxed">
          Incrível! Quando terminar sua produção, tire uma foto do resultado e use o botão <span className="text-white font-bold italic">Câmera/Editar</span> para substituir a imagem original pela sua! Deixe seu app com a sua cara. ✨
        </p>
      </div>
    </div>
  </div>
);

const FutureUpdatesBox = () => (
  <div className="running-border-future my-8 animate-in slide-in-from-bottom-10 duration-700">
    <div className="running-border-inner p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-yellow-500/20 rounded-2xl flex items-center justify-center">
          <TrendingUp className="text-yellow-400" size={24} />
        </div>
        <div>
          <h4 className="text-lg font-tech font-bold text-yellow-400 uppercase tracking-tighter">Próxima Grande Atualização</h4>
          <p className="text-[10px] text-white/40 uppercase font-black tracking-widest">Sincronizando Futuro...</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        <div className="glass p-4 rounded-2xl border-white/5 flex items-center gap-4">
          <Trophy className="text-pink-400 shrink-0" size={20} />
          <p className="text-xs text-white/80">Duelos Semanais e Mensais de Looks valendo <span className="text-pink-400 font-bold">Prêmios em Dinheiro</span> e Viagens VIP para o Top 1 de cada região!</p>
        </div>
        <div className="glass p-4 rounded-2xl border-white/5 flex items-center gap-4">
          <DollarSign className="text-blue-400 shrink-0" size={20} />
          <p className="text-xs text-white/80">Programa de Afiliados: Fature mais de <span className="text-blue-400 font-bold">R$ 4.897,90 por mês</span>. Comece com 50% de comissão, chegando até 80%!</p>
        </div>
      </div>
      
      <div className="flex justify-center pt-2">
        <Plane className="text-white/20 animate-bounce" size={24} />
      </div>
    </div>
  </div>
);

const SophiaSignature = ({ size = "text-4xl" }: { size?: string }) => (
  <div className={`flex flex-col items-center py-10 animate-in fade-in duration-1000`}>
    <span className={`${size} font-signature rubric-3d select-none`}>
      Sophia Zuck
    </span>
    <div className="h-px w-24 bg-gradient-to-r from-transparent via-pink-500 to-transparent mt-2 opacity-50"></div>
  </div>
);

const App: React.FC = () => {
  // Navigation & State
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedLook, setSelectedLook] = useState<MakeupLook | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<StyleGuide | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom Images State (Persisted in LocalStorage)
  const [customImages, setCustomImages] = useState<Record<number, string>>(() => {
    const saved = localStorage.getItem('glam_tech_custom_images');
    return saved ? JSON.parse(saved) : {};
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // AI Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Daily Tip Logic
  const dailyTip = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return DAILY_TIPS[dayOfYear % DAILY_TIPS.length];
  }, []);

  const progressCount = completedIds.length;
  const isVipUnlocked = progressCount >= 10;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isTyping]);

  useEffect(() => {
    localStorage.setItem('glam_tech_custom_images', JSON.stringify(customImages));
  }, [customImages]);

  const filteredLooks = useMemo(() => {
    return MAKEUP_LOOKS.filter(l => 
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.technique.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const toggleComplete = (id: number) => {
    setCompletedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingId !== null) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setCustomImages(prev => ({ ...prev, [editingId]: base64String }));
        setEditingId(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerImageEdit = (id: number) => {
    setEditingId(id);
    fileInputRef.current?.click();
  };

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;
    const newMsg: ChatMessage = { role: 'user', text: userInput };
    setChatHistory(prev => [...prev, newMsg]);
    setUserInput('');
    setIsTyping(true);
    const response = await askSophia(userInput, chatHistory.map(h => ({ role: h.role, parts: [{ text: h.text }] })));
    setIsTyping(false);
    setChatHistory(prev => [...prev, { role: 'model', text: response }]);
  };

  return (
    <div className="min-h-screen pb-32 relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImageUpload} 
        className="hidden" 
        accept="image/*" 
      />
      
      {/* Header Bar */}
      <header className="fixed top-0 w-full z-40 glass border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 via-pink-500 to-blue-400 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-500/30">
            <span className="font-signature text-2xl text-white select-none drop-shadow-md">SZ</span>
          </div>
          <div>
            <h1 className="font-tech font-bold text-lg tracking-tighter leading-none bg-gradient-to-r from-pink-200 to-blue-200 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(244,114,182,0.6)]">
              MAQUIAGENS DA GRINGA
            </h1>
            <span className="text-[10px] text-white/50 uppercase tracking-widest">by Sophia Zuck</span>
          </div>
        </div>
        <button onClick={() => setActiveTab('bio')} className="flex flex-col items-center btn-interact">
          <div className={`w-10 h-10 rounded-full border-2 p-0.5 overflow-hidden transition-all ${activeTab === 'bio' ? 'border-[#FF007F]' : 'border-white/20'}`}>
            <img src={SOPHIA_BIO.image} alt="Sophia Zuck" className="w-full h-full object-cover rounded-full" />
          </div>
        </button>
      </header>

      {/* Main Container */}
      <main className="pt-24 px-6 max-w-lg mx-auto relative z-10 animate-in fade-in duration-700">
        
        {/* Tab: HOME */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden p-8 rounded-[40px] glass neon-pink-border bg-gradient-to-br from-[#FF007F]/20 to-transparent">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={80} /></div>
              <span className="inline-block px-3 py-1 bg-[#FF007F] text-white text-[10px] font-black rounded-lg uppercase mb-4 tracking-widest">Dica do Dia</span>
              <h3 className="text-xl font-mont font-bold text-white mb-2 leading-tight">"{dailyTip}"</h3>
              <p className="text-xs text-white/60 italic">Segredos da gringa sincronizados.</p>
            </div>

            <section className="grid grid-cols-1 gap-6">
              <RunningBorderButton onClick={() => setActiveTab('gallery')} className="w-full rounded-[40px]">
                <div className="p-8 flex items-center gap-6">
                  <div className="w-16 h-16 bg-purple-600/20 rounded-2xl flex items-center justify-center"><LayoutGrid className="text-purple-400" size={32} /></div>
                  <div className="text-left">
                    <h5 className="font-tech font-bold text-lg text-white">AS 20 MAKES</h5>
                    <p className="text-xs text-white/40 uppercase tracking-tighter font-black">Tendências Gringas</p>
                  </div>
                </div>
              </RunningBorderButton>
              
              <RunningBorderButton onClick={() => setActiveTab('style')} className="w-full rounded-[40px] relative">
                <div className="p-8 flex items-center gap-6">
                  <div className="w-16 h-16 bg-yellow-600/20 rounded-2xl flex items-center justify-center"><ShoppingBag className="text-yellow-400" size={32} /></div>
                  <div className="text-left">
                    <h5 className="font-tech font-bold text-lg text-white">GUIA VIP ESTILO</h5>
                    <p className="text-xs text-white/40 uppercase tracking-tighter font-black">20 Looks de Passarela</p>
                  </div>
                </div>
                {!isVipUnlocked && <Lock className="absolute top-6 right-6 text-white/20" size={24} />}
              </RunningBorderButton>

              <RunningBorderButton onClick={() => setActiveTab('bio')} className="w-full rounded-[40px]">
                <div className="p-8 flex items-center gap-6">
                  <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center"><UserIcon className="text-blue-400" size={32} /></div>
                  <div className="text-left">
                    <h5 className="font-tech font-bold text-lg text-white">BIO SOPHIA ZUCK</h5>
                    <p className="text-xs text-white/40 uppercase tracking-tighter font-black">A Mestra do Carnaval</p>
                  </div>
                </div>
              </RunningBorderButton>
            </section>

            <div className="p-8 glass rounded-[40px] border-dashed border-white/10 text-center">
              <p className="text-xs text-white/40 mb-2 uppercase font-black tracking-widest">Nível de Sincronia VIP</p>
              <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden mb-4">
                <div className="h-full bg-gradient-to-r from-purple-600 via-[#FF007F] to-purple-600 transition-all duration-1000" style={{ width: `${Math.min(100, (progressCount / 10) * 100)}%` }}></div>
              </div>
              <h6 className="font-tech text-white font-bold">{progressCount < 10 ? `Faltam ${10 - progressCount} Makes para o VIP` : 'Status VIP Ativo! ✨'}</h6>
            </div>

            {/* Future Updates Box */}
            <FutureUpdatesBox />

            <SophiaSignature />
          </div>
        )}

        {/* Tab: BIO */}
        {activeTab === 'bio' && (
          <div className="space-y-8 pb-12 animate-in slide-in-from-right-4 duration-500">
             <div className="relative group overflow-hidden rounded-[50px] neon-pink-border">
                <img src={SOPHIA_BIO.image} className="w-full aspect-[3/4] object-cover" alt="Sophia Zuck Profile" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
                <div className="absolute bottom-10 left-8">
                   <h2 className="text-4xl font-tech font-bold italic">{SOPHIA_BIO.name}</h2>
                   <div className="flex gap-2 mt-2">
                      <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{SOPHIA_BIO.age} anos</span>
                      <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{SOPHIA_BIO.origin}</span>
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <h4 className="font-tech text-[#FF007F] text-xs uppercase tracking-widest">Trajetória e Prêmios</h4>
                <div className="flex flex-wrap gap-2">
                   {SOPHIA_BIO.titles.map((title, i) => (
                     <div key={i} className="glass px-4 py-3 rounded-2xl flex items-center gap-3 border-white/5">
                        <Award className="text-yellow-500" size={16} />
                        <span className="text-xs font-bold text-white/80">{title}</span>
                     </div>
                   ))}
                </div>
             </div>

             <div className="glass p-8 rounded-[40px] border-white/5 bg-gradient-to-br from-white/5 to-transparent">
                <p className="text-sm text-white/80 leading-relaxed text-justify italic">
                   {SOPHIA_BIO.fullStory}
                </p>
             </div>

             <button 
               onClick={() => setActiveTab('home')}
               className="w-full p-6 glass rounded-[32px] border-[#FF007F]/30 text-[#FF007F] font-tech font-bold uppercase tracking-widest flex items-center justify-center gap-3 btn-interact"
             >
               <ArrowRight className="rotate-180" size={20} /> Voltar ao Início
             </button>

             <SophiaSignature size="text-5xl" />
          </div>
        )}

        {/* Tab: GALLERY (20 MAKES) */}
        {activeTab === 'gallery' && (
          <div className="space-y-6 pb-12 animate-in slide-in-from-right-4 duration-500">
            <h2 className="text-3xl font-tech font-bold neon-pink-text uppercase tracking-tighter">Maquiagens Gringas</h2>
            
            <ThematicInfoBox />

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input type="text" placeholder="Buscar segredo gringo..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full glass border-white/10 rounded-2xl py-4 pl-12 pr-6 outline-none focus:border-[#FF007F] text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {filteredLooks.map((look) => (
                <div key={look.id} onClick={() => setSelectedLook(look)} className="group relative glass rounded-[32px] overflow-hidden border-white/10 hover:neon-pink-border transition-all active:scale-95">
                  <div className="aspect-square relative overflow-hidden">
                    <img src={customImages[look.id] || look.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); triggerImageEdit(look.id); }}
                      className="absolute top-2 left-2 w-8 h-8 glass rounded-full flex items-center justify-center text-white/60 hover:text-[#FF007F] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Camera size={14} />
                    </button>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-left">
                    <span className="text-[10px] font-black text-[#FF007F]">{String(look.id).padStart(2, '0')}</span>
                    <h3 className="font-bold text-sm text-white truncate">{look.name}</h3>
                  </div>
                  {completedIds.includes(look.id) && <div className="absolute top-3 right-3"><CheckCircle2 className="text-green-500" size={16} /></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: STYLE GUIDE (20 LOOKS VIP) */}
        {activeTab === 'style' && (
          <div className="space-y-6 pb-12 animate-in slide-in-from-right-4 duration-500">
            {!isVipUnlocked ? (
              <div className="py-20 text-center flex flex-col items-center">
                <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border-4 border-dashed border-white/10"><Lock className="text-white/20" size={48} /></div>
                <h3 className="text-2xl font-tech font-bold mb-4">ÁREA VIP BLOQUEADA</h3>
                <p className="text-white/40 text-sm px-10 mb-8">Marque pelo menos <strong>10 maquiagens</strong> como concluídas para Sophia revelar os 20 looks gringos.</p>
                <button onClick={() => setActiveTab('gallery')} className="px-10 py-4 glass rounded-2xl font-bold hover:neon-pink-border transition-all">Dominar Makes</button>
              </div>
            ) : (
              <div className="space-y-8">
                <h2 className="text-3xl font-tech font-bold text-yellow-500 uppercase tracking-tighter">Guia de Estilo VIP</h2>
                
                <ThematicInfoBox />

                <div className="grid grid-cols-1 gap-6">
                  {STYLE_GUIDES.map(guide => (
                    <div key={guide.id} onClick={() => setSelectedStyle(guide)} className="glass rounded-[40px] overflow-hidden border-white/10 group active:scale-95 transition-all">
                      <div className="aspect-video relative overflow-hidden">
                        <img src={customImages[guide.id] || guide.image} className="w-full h-full object-cover group-hover:scale-105 transition-all" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Zap className="text-yellow-500" size={48} />
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); triggerImageEdit(guide.id); }}
                          className="absolute top-4 left-4 w-10 h-10 glass rounded-full flex items-center justify-center text-white/60 hover:text-yellow-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Camera size={20} />
                        </button>
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-bold italic">{guide.name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <Star size={12} className="fill-yellow-500 text-yellow-500" />
                          <span className="text-[10px] text-white/40 uppercase font-black tracking-widest">Fashion Intel Gringa</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Navigation */}
      <nav className="fixed bottom-6 left-6 right-6 z-50 glass rounded-[32px] border-white/10 p-2 flex items-center justify-around shadow-2xl">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all btn-interact ${activeTab === 'home' ? 'bg-[#FF007F] text-white shadow-lg shadow-[#FF007F]/30' : 'text-white/40'}`}><HomeIcon size={20} /><span className="text-[8px] font-black uppercase">Home</span></button>
        <button onClick={() => setActiveTab('gallery')} className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all btn-interact ${activeTab === 'gallery' ? 'bg-[#FF007F] text-white shadow-lg shadow-[#FF007F]/30' : 'text-white/40'}`}><LayoutGrid size={20} /><span className="text-[8px] font-black uppercase">Makes</span></button>
        <button onClick={() => setActiveTab('style')} className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all btn-interact ${activeTab === 'style' ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-600/30' : 'text-white/40'}`}><ShoppingBag size={20} /><span className="text-[8px] font-black uppercase">VIP Looks</span></button>
        <button onClick={() => setActiveTab('bio')} className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all btn-interact ${activeTab === 'bio' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-white/40'}`}><UserIcon size={20} /><span className="text-[8px] font-black uppercase">Sophia</span></button>
      </nav>

      {/* Detail Modals (Makeup & Style) */}
      {selectedLook && (
        <div className="fixed inset-0 z-[100] animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/95" onClick={() => setSelectedLook(null)}></div>
          <div className="absolute bottom-0 w-full glass rounded-t-[50px] max-h-[92vh] overflow-y-auto border-t border-[#FF007F]/30 animate-in slide-in-from-bottom-full duration-500 no-scrollbar">
            <div className="sticky top-0 z-20 p-8 flex justify-between items-center bg-black/60 backdrop-blur-md">
              <button onClick={() => setSelectedLook(null)} className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white border border-white/10 btn-interact"><X size={24} /></button>
              <button onClick={() => toggleComplete(selectedLook.id)} className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all btn-interact ${completedIds.includes(selectedLook.id) ? 'bg-green-600 shadow-lg shadow-green-600/30' : 'glass'}`}>
                {completedIds.includes(selectedLook.id) && <CheckCircle2 size={18} />} {completedIds.includes(selectedLook.id) ? 'Concluído' : 'Marcar Feito'}
              </button>
            </div>
            <div className="px-8 pb-16 space-y-12">
              <div className="relative group overflow-hidden rounded-[40px] neon-pink-border">
                <img src={customImages[selectedLook.id] || selectedLook.image} className="w-full aspect-video object-cover" />
                <button 
                  onClick={() => triggerImageEdit(selectedLook.id)}
                  className="absolute bottom-4 right-4 p-4 glass rounded-2xl flex items-center gap-2 text-white/80 hover:text-[#FF007F] transition-all btn-interact"
                >
                  <Edit3 size={18} /> <span className="text-xs font-bold uppercase tracking-widest">Editar Foto</span>
                </button>
              </div>

              <ThematicInfoBox />

              <div className="space-y-4 text-center">
                <h2 className="text-4xl font-tech font-bold italic">{selectedLook.name}</h2>
                <div className="flex justify-center gap-4 text-[10px] font-black uppercase text-[#FF007F] tracking-widest">
                  <span>{selectedLook.technique}</span>
                  <span className="text-white/20">|</span>
                  <span>{selectedLook.difficulty}</span>
                </div>
              </div>
              <div className="space-y-12">
                {selectedLook.steps.map((step, i) => (
                  <div key={i} className="space-y-4 p-8 glass rounded-[40px] border-white/5 bg-gradient-to-br from-[#FF007F]/5 to-transparent">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl glass border-[#FF007F]/20 flex items-center justify-center font-tech font-bold text-[#FF007F]">{i+1}</div>
                      <h5 className="font-tech text-xs text-[#FF007F] font-black uppercase tracking-widest">{step.split(':')[0]}</h5>
                    </div>
                    <p className="text-sm text-white/80 leading-relaxed text-justify">{step.split(':')[1]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Style Modal */}
      {selectedStyle && (
        <div className="fixed inset-0 z-[100] animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/95" onClick={() => setSelectedStyle(null)}></div>
          <div className="absolute bottom-0 w-full glass rounded-t-[50px] max-h-[92vh] overflow-y-auto border-t border-yellow-500/30 animate-in slide-in-from-bottom-full duration-500 no-scrollbar">
            <div className="sticky top-0 z-20 p-8 flex justify-between items-center bg-black/60 backdrop-blur-md">
              <button onClick={() => setSelectedStyle(null)} className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white border border-white/10 btn-interact"><X size={24} /></button>
              <h4 className="font-tech font-bold text-yellow-500 uppercase tracking-widest">Fashion Detail</h4>
            </div>
            <div className="px-8 pb-16 space-y-12">
              <div className="relative group overflow-hidden rounded-[40px] border border-yellow-500/30">
                <img src={customImages[selectedStyle.id] || selectedStyle.image} className="w-full aspect-video object-cover" />
                <button 
                  onClick={() => triggerImageEdit(selectedStyle.id)}
                  className="absolute bottom-4 right-4 p-4 glass rounded-2xl flex items-center gap-2 text-white/80 hover:text-yellow-500 transition-all btn-interact"
                >
                  <Edit3 size={18} /> <span className="text-xs font-bold uppercase tracking-widest">Editar Look</span>
                </button>
              </div>

              <ThematicInfoBox />

              <div className="space-y-4 text-center"><h2 className="text-4xl font-tech font-bold italic text-yellow-500">{selectedStyle.name}</h2></div>
              {[ 
                {t: "CONCEITO", d: selectedStyle.description}, 
                {t: "COMO ESCOLHER", d: selectedStyle.howToChoose}, 
                {t: "COMBINAÇÃO", d: selectedStyle.combination}, 
                {t: "COMO VESTIR", d: selectedStyle.howToWear} 
              ].map((p, i) => (
                <div key={i} className="space-y-4 p-8 glass rounded-[40px] border-white/5 bg-gradient-to-br from-yellow-500/5 to-transparent">
                  <h5 className="font-tech text-xs text-yellow-500 font-black uppercase tracking-widest mb-4">{p.t}</h5>
                  <p className="text-sm text-white/80 leading-relaxed text-justify">{p.d.split(':')[1]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Bot */}
      {!isChatOpen && <button onClick={() => setIsChatOpen(true)} className="fixed bottom-32 right-6 z-50 w-16 h-16 bg-gradient-to-tr from-purple-600 to-[#FF007F] rounded-full shadow-2xl flex items-center justify-center animate-pulse btn-interact"><Zap size={28} className="text-white" /></button>}

      {/* AI Chat Drawer */}
      {isChatOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          <div className="absolute inset-0 bg-black/80" onClick={() => setIsChatOpen(false)}></div>
          <div className="relative w-full max-w-md bg-black h-full flex flex-col animate-in slide-in-from-right-full duration-500 border-l border-white/10">
            <div className="p-8 glass flex items-center justify-between pt-16"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-[#FF007F] rounded-2xl flex items-center justify-center"><Zap className="text-white" size={24} /></div><h3 className="font-tech font-bold text-white">GLAMBOT</h3></div><button onClick={() => setIsChatOpen(false)} className="btn-interact"><X size={28} /></button></div>
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {chatHistory.map((msg, idx) => (<div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] p-5 rounded-3xl ${msg.role === 'user' ? 'bg-[#FF007F]' : 'glass'}`}><p className="text-sm">{msg.text}</p></div></div>))}
              {isTyping && <div className="text-xs text-[#FF007F] font-tech animate-pulse">Sincronizando glitter...</div>}
              <div ref={chatEndRef} />
            </div>
            <div className="p-8 glass"><div className="relative"><input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Comando de brilho..." className="w-full bg-white/5 rounded-[24px] py-5 pl-8 pr-16 outline-none border border-white/10 text-sm" /><button onClick={handleSendMessage} className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-white text-black rounded-full flex items-center justify-center btn-interact"><ArrowRight size={20} /></button></div></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
