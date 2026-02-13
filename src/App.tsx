import { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  FileText,
  Search,
  Settings,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  Notebook,
  Plus,
  Home,
  ChevronRight,
  Trash2,
  FolderPlus,
  ArrowRight,
  LayoutGrid,
  List as ListIcon
} from 'lucide-react';
import ReactFlow, {
  Background,
  Handle,
  Position,
  type Node,
  type Edge
} from 'reactflow';
import 'reactflow/dist/style.css';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for tailwind class merging
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Custom Node Components for React Flow
const PipelineNode = ({ data }: { data: { label: string, status: 'done' | 'active' | 'pending', icon: any } }) => (
  <div className={cn(
    "px-4 py-3 min-w-[150px] shadow-2xl glass rounded-2xl border-2 flex items-center gap-3",
    data.status === 'done' && "border-emerald-500/50 bg-emerald-500/5",
    data.status === 'active' && "border-blue-500 bg-blue-500/10 shadow-blue-500/20",
    data.status === 'pending' && "border-slate-800 bg-slate-900/50 grayscale"
  )}>
    <Handle type="target" position={Position.Left} className="opacity-0" />
    <div className={cn(
      "p-2 rounded-xl",
      data.status === 'done' && "bg-emerald-500/20 text-emerald-400",
      data.status === 'active' && "bg-blue-500/20 text-blue-400",
      data.status === 'pending' && "bg-slate-800 text-slate-500"
    )}>
      <data.icon size={18} />
    </div>
    <div>
      <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{data.label}</p>
      <p className="text-sm font-semibold capitalize">{data.status === 'active' ? 'En cours' : data.status}</p>
    </div>
    <Handle type="source" position={Position.Right} className="opacity-0" />
  </div>
);

const nodeTypes = {
  pipeline: PipelineNode,
};

// Initial Data for React Flow
const initialNodes: Node[] = [
  {
    id: '1',
    type: 'pipeline',
    position: { x: 0, y: 0 },
    data: { label: 'Sourcing', status: 'done', icon: Search }
  },
  {
    id: '2',
    type: 'pipeline',
    position: { x: 220, y: 0 },
    data: { label: 'Entretien E1', status: 'done', icon: Users }
  },
  {
    id: '3',
    type: 'pipeline',
    position: { x: 440, y: 0 },
    data: { label: 'Préparation E2', status: 'active', icon: Notebook }
  },
  {
    id: '4',
    type: 'pipeline',
    position: { x: 660, y: 0 },
    data: { label: 'Décision Final', status: 'pending', icon: CheckCircle2 }
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e2-3', source: '2', target: '3', animated: true },
  { id: 'e3-4', source: '3', target: '4', animated: false },
];

export default function App() {
  const [view, setView] = useState<'home' | 'detail'>(() => {
    return (localStorage.getItem('prepe2_view') as 'home' | 'detail') || 'home';
  });

  const [candidates, setCandidates] = useState<any[]>(() => {
    const saved = localStorage.getItem('prepe2_candidates');
    if (saved) return JSON.parse(saved);

    // Migration from old single-candidate schema if exists
    const oldCandidate = localStorage.getItem('prepe2_candidate');
    if (oldCandidate) {
      try {
        const c = JSON.parse(oldCandidate);
        return [{ ...c, id: '1', notes: localStorage.getItem('prepe2_notes') || '', status: 'prep' }];
      } catch (e) {
        return [];
      }
    }

    return [];
  });

  const [currentCandidateId, setCurrentCandidateId] = useState<string | null>(() => {
    return localStorage.getItem('prepe2_current_id');
  });

  // State for managing display mode (grid or list)
  const [displayMode, setDisplayMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('prepe2_display_mode') as 'grid' | 'list') || 'grid';
  });

  const [activeTab, setActiveTab] = useState<'prep' | 'notes' | 'history'>(() => {
    const saved = localStorage.getItem('prepe2_active_tab');
    return (saved as 'prep' | 'notes' | 'history') || 'prep';
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [generatedPath, setGeneratedPath] = useState<string | null>(() => {
    return localStorage.getItem('prepe2_last_path');
  });
  const [showToast, setShowToast] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('prepe2_view', view);
  }, [view]);

  useEffect(() => {
    localStorage.setItem('prepe2_candidates', JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    if (currentCandidateId) {
      localStorage.setItem('prepe2_current_id', currentCandidateId);
    }
  }, [currentCandidateId]);

  useEffect(() => {
    localStorage.setItem('prepe2_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('prepe2_display_mode', displayMode);
  }, [displayMode]);

  useEffect(() => {
    if (generatedPath) {
      localStorage.setItem('prepe2_last_path', generatedPath);
    }
  }, [generatedPath]);

  // Derived state
  const currentCandidate = candidates.find(c => c.id === currentCandidateId);

  const updateCurrentCandidate = (updates: any) => {
    setCandidates(prev => prev.map(c =>
      c.id === currentCandidateId ? { ...c, ...updates } : c
    ));
  };

  const handleCreateNew = () => {
    const newId = Date.now().toString();
    const newCandidate = {
      id: newId,
      trigramme: 'NEW',
      poste: 'DEV',
      recruteur: 'Arthur',
      date: new Date().toISOString().split('T')[0],
      notes: `# Préparation E2 - NEW\n- Client: \n- Points à challenger:`,
      status: 'prep'
    };
    setCandidates(prev => [newCandidate, ...prev]);
    setCurrentCandidateId(newId);
    setView('detail');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Supprimer ce candidat ?")) {
      setCandidates(prev => prev.filter(c => c.id !== id));
      if (currentCandidateId === id) setCurrentCandidateId(null);
    }
  };

  const handleGenerate = async () => {
    if (!currentCandidate) return;
    setIsGenerating(true);
    setGenerationStatus('idle');
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...currentCandidate })
      });

      if (response.ok) {
        setGenerationStatus('success');
        const data = await response.json();
        setGeneratedPath(data.path);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 5000);
      } else {
        setGenerationStatus('error');
        const error = await response.json();
        alert(`Erreur: ${error.message}`);
      }
    } catch (err) {
      setGenerationStatus('error');
      alert(`Erreur de connexion: ${err}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenFolder = async () => {
    if (!generatedPath) {
      alert("Générez d'abord le dossier !");
      return;
    }
    try {
      await fetch('/api/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: generatedPath })
      });
    } catch (err) {
      alert(`Erreur lors de l'ouverture: ${err}`);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden text-slate-200">
      {/* Sidebar */}
      <aside className="w-16 lg:w-64 border-r border-slate-800 flex flex-col items-center lg:items-stretch py-6 px-4 gap-8 bg-slate-950/50">
        <div className="flex items-center gap-3 px-2 cursor-pointer" onClick={() => setView('home')}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Notebook className="text-white" size={20} />
          </div>
          <span className="hidden lg:block font-bold text-lg tracking-tight">PrepE2 <span className="text-blue-500">SM</span></span>
        </div>

        <nav className="flex flex-col gap-2">
          <button
            onClick={() => setView('home')}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-xl transition-all group",
              view === 'home' ? "bg-blue-500/10 text-blue-400 font-medium" : "hover:bg-slate-800 text-slate-400"
            )}
          >
            <Users size={20} className="group-hover:scale-110 transition-transform" />
            <span className="hidden lg:block">Candidats</span>
          </button>
          <button className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 transition-all group">
            <Calendar size={20} className="group-hover:scale-110 transition-transform" />
            <span className="hidden lg:block">Calendrier</span>
          </button>
          <button className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 transition-all group">
            <FileText size={20} className="group-hover:scale-110 transition-transform" />
            <span className="hidden lg:block">Modèles</span>
          </button>
        </nav>

        <div className="mt-auto">
          <button className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 transition-all w-full group">
            <Settings size={20} className="group-hover:scale-110 transition-transform" />
            <span className="hidden lg:block">Paramètres</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-950">
        {view === 'home' ? (
          <div className="flex-1 flex flex-col p-10 overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h1 className="text-3xl font-bold mb-2">Tableau de bord</h1>
                <p className="text-slate-400">Gérez vos entretiens et suivis de recrutement</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1">
                  <button
                    onClick={() => setDisplayMode('grid')}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      displayMode === 'grid' ? "bg-slate-800 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
                    )}
                    title="Vue Grille"
                  >
                    <LayoutGrid size={18} />
                  </button>
                  <button
                    onClick={() => setDisplayMode('list')}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      displayMode === 'list' ? "bg-slate-800 text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
                    )}
                    title="Vue Liste"
                  >
                    <ListIcon size={18} />
                  </button>
                </div>
                <button
                  onClick={handleCreateNew}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                  <Plus size={20} />
                  Nouvel Entretien
                </button>
              </div>
            </div>

            <div className={cn(
              displayMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" : "flex flex-col gap-2"
            )}>
              {candidates.length === 0 ? (
                <div className="col-span-full py-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/20">
                  <Users size={40} className="text-slate-700 mb-4" />
                  <p className="text-slate-500 font-medium">Aucun entretien planifié</p>
                </div>
              ) : displayMode === 'grid' ? (
                candidates.map(candidate => (
                  <div
                    key={candidate.id}
                    onClick={() => {
                      setCurrentCandidateId(candidate.id);
                      setView('detail');
                    }}
                    className="glass p-6 rounded-3xl group cursor-pointer border border-transparent hover:border-blue-500/30 transition-all hover:translate-y-[-4px]"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-blue-400 font-bold text-lg group-hover:bg-blue-600 group-hover:text-white transition-all">
                        {candidate.trigramme[0]}
                      </div>
                      <button
                        onClick={(e) => handleDelete(candidate.id, e)}
                        className="p-2 text-slate-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <h3 className="text-xl font-bold mb-1">{candidate.trigramme} — {candidate.poste}</h3>
                    <p className="text-sm text-slate-500 mb-6 flex items-center gap-2">
                      <Calendar size={14} /> {candidate.date} • {candidate.recruteur}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[0.6rem] font-bold uppercase",
                        candidate.status === 'suivi' ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      )}>
                        {candidate.status === 'suivi' ? 'Suivi en cours' : 'Préparation'}
                      </span>
                      <ChevronRight size={16} className="text-slate-600 group-hover:text-blue-400 transition-all group-hover:translate-x-1" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/80">
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Candidat</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Poste</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Recruteur</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Date</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Statut</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {candidates.map(candidate => (
                        <tr
                          key={candidate.id}
                          onClick={() => {
                            setCurrentCandidateId(candidate.id);
                            setView('detail');
                          }}
                          className="hover:bg-blue-500/5 cursor-pointer transition-colors group"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-blue-400 font-bold text-xs group-hover:bg-blue-600 group-hover:text-white transition-all">
                                {candidate.trigramme[0]}
                              </div>
                              <span className="font-bold">{candidate.trigramme}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-300">{candidate.poste}</td>
                          <td className="px-6 py-4 text-slate-400 text-sm">{candidate.recruteur}</td>
                          <td className="px-6 py-4 text-slate-400 text-sm">{candidate.date}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-[0.6rem] font-bold uppercase inline-block",
                              candidate.status === 'suivi' ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            )}>
                              {candidate.status === 'suivi' ? 'Suivi' : 'Prep'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={(e) => handleDelete(candidate.id, e)}
                              className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : currentCandidate ? (
          <>
            {/* Top Header */}
            <header className="h-20 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 flex-shrink-0">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setView('home')}
                  className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400"
                >
                  <Home size={20} />
                </button>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold">{currentCandidate.trigramme} — {currentCandidate.poste}</h2>
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[0.65rem] font-bold border uppercase tracking-tighter",
                      currentCandidate.status === 'suivi' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    )}>
                      Étape active: {currentCandidate.status === 'suivi' ? 'Suivi Entretien' : 'Prep E2'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Chargé de recrutement: <span className="text-slate-300">{currentCandidate.recruteur}</span> • Date: {currentCandidate.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-1 p-1 bg-slate-800/50 rounded-xl mr-4">
                  <button
                    onClick={() => updateCurrentCandidate({ status: 'prep' })}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[0.65rem] font-black uppercase transition-all",
                      currentCandidate.status === 'prep' ? "bg-slate-700 text-white shadow-sm" : "text-slate-500"
                    )}
                  >
                    PREP
                  </button>
                  <button
                    onClick={() => updateCurrentCandidate({ status: 'suivi' })}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[0.65rem] font-black uppercase transition-all",
                      currentCandidate.status === 'suivi' ? "bg-slate-700 text-white shadow-sm" : "text-slate-500"
                    )}
                  >
                    SUIVI
                  </button>
                </div>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className={cn(
                    "px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 transition-colors text-sm font-medium flex items-center gap-2",
                    isGenerating && "opacity-50 cursor-not-allowed",
                    generationStatus === 'success' && "border-emerald-500/50 text-emerald-400",
                    generationStatus === 'error' && "border-red-500/50 text-red-400"
                  )}
                >
                  <FolderPlus size={16} className={isGenerating ? "animate-spin" : ""} />
                  {isGenerating ? "Génération..." : generationStatus === 'success' ? "Dossier Créé !" : "Générer Dossier"}
                </button>
                <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors text-sm font-bold shadow-lg shadow-blue-600/20 active:scale-95">
                  {currentCandidate.status === 'suivi' ? 'Valider Decision' : 'Valider Préparation'}
                </button>
              </div>
            </header>

            {/* Dynamic Area */}
            <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-8 custom-scrollbar">
              {/* Nodal Pipeline View */}
              <section className="min-h-[256px] h-64 rounded-3xl glass relative overflow-hidden group">
                <div className="absolute top-6 left-8 z-10">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Workflow Overview</h3>
                  <p className="text-sm font-medium text-slate-400">Progression du candidat dans le cycle ESN</p>
                </div>
                <ReactFlow
                  nodes={initialNodes}
                  edges={initialEdges}
                  nodeTypes={nodeTypes}
                  fitView
                  style={{ height: '100%', width: '100%' }}
                  className="grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700"
                >
                  <Background color="#1e293b" gap={20} />
                </ReactFlow>
              </section>

              {/* Interaction Area (Split Screen) */}
              <section className="flex-1 grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)] gap-6">
                {/* Left: Input / Configuration */}
                <div className="flex flex-col gap-4">
                  <div className="glass rounded-3xl p-6 flex flex-col gap-6">
                    <h3 className="font-bold flex items-center gap-2">
                      <Settings size={18} className="text-blue-500" />
                      Paramètres de l'arborescence
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase pl-1">Trigramme</label>
                        <input
                          type="text"
                          value={currentCandidate.trigramme}
                          onChange={e => updateCurrentCandidate({ trigramme: e.target.value.toUpperCase().slice(0, 3) })}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase pl-1">Type de poste</label>
                          <select
                            value={currentCandidate.poste}
                            onChange={e => updateCurrentCandidate({ poste: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                          >
                            <option>DEV</option>
                            <option>AMOA</option>
                            <option>PO</option>
                            <option>TEST</option>
                            <option>CP</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase pl-1">Recruteur</label>
                          <select
                            value={currentCandidate.recruteur}
                            onChange={e => updateCurrentCandidate({ recruteur: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                          >
                            <option>Arthur</option>
                            <option>Mouna</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase pl-1">Date de l'entretien</label>
                        <input
                          type="date"
                          value={currentCandidate.date}
                          onChange={e => updateCurrentCandidate({ date: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-300"
                        />
                      </div>
                    </div>

                    <div className="mt-2 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/20">
                      <div className="flex items-center gap-3 text-blue-400 mb-2">
                        <AlertCircle size={14} />
                        <span className="text-[0.7rem] font-bold uppercase tracking-wider">Note Système</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        La création automatique de l'arborescence inclut la copie des templates MD standardisés pour Open.
                      </p>
                    </div>
                  </div>

                  {/* Quick Actions Card */}
                  <div className="glass rounded-3xl p-6 bg-gradient-to-br from-slate-900 to-slate-950 flex flex-col gap-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <Clock size={18} className="text-amber-500" />
                      Actions Rapides
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        onClick={handleOpenFolder}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group",
                          generatedPath ? "hover:bg-slate-800 border border-transparent hover:border-slate-700" : "opacity-30 cursor-not-allowed"
                        )}
                      >
                        <span className="text-sm">Ouvrir Dossier Local</span>
                        <ExternalLink size={14} className="text-slate-500 group-hover:text-white transition-colors" />
                      </button>
                      <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all flex items-center justify-between group">
                        <span className="text-sm">Consulter CR E1 (WAO)</span>
                        <ExternalLink size={14} className="text-slate-500 group-hover:text-white transition-colors" />
                      </button>
                      <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all flex items-center justify-between group">
                        <span className="text-sm">Accès CV PDF</span>
                        <ExternalLink size={14} className="text-slate-500 group-hover:text-white transition-colors" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right: Expert Editor / Prep Panel */}
                <div className="glass rounded-3xl flex flex-col overflow-hidden border-2 border-slate-800 shadow-2xl">
                  <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/30">
                    <div className="flex gap-1 p-1 bg-slate-950 rounded-xl">
                      <button
                        onClick={() => setActiveTab('prep')}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                          activeTab === 'prep' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                        )}
                      >
                        {currentCandidate.status === 'suivi' ? 'NOTES E2' : 'PREP E2'}
                      </button>
                      <button
                        onClick={() => setActiveTab('notes')}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                          activeTab === 'notes' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                        )}
                      >
                        {currentCandidate.status === 'suivi' ? 'DECISION' : 'NOTES LIVE'}
                      </button>
                      <button
                        onClick={() => setActiveTab('history')}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                          activeTab === 'history' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                        )}
                      >
                        HISTORIQUE
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      <span className="text-[0.65rem] font-bold text-slate-500 uppercase tracking-widest">Auto-save Enabled</span>
                    </div>
                  </div>
                  <div className="flex-1 relative">
                    <textarea
                      value={currentCandidate.notes}
                      onChange={e => updateCurrentCandidate({ notes: e.target.value })}
                      className="w-full h-full bg-transparent p-8 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                    />
                    <div className="absolute bottom-6 right-6">
                      <button className="p-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-all shadow-xl active:scale-95">
                        <ArrowRight size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <button onClick={() => setView('home')} className="px-6 py-3 bg-blue-600 rounded-xl font-bold">Retour à l'accueil</button>
          </div>
        )}

        {/* Toast Notification */}
        <div className={cn(
          "fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 transform",
          showToast ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0 pointer-events-none"
        )}>
          <div className="bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-xl px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Dossier Généré avec succès !</p>
              <p className="text-[0.65rem] text-slate-400 font-medium">{generatedPath?.slice(-40)}...</p>
            </div>
            <button
              onClick={handleOpenFolder}
              className="ml-4 px-3 py-1.5 bg-emerald-500 text-slate-950 text-xs font-bold rounded-lg hover:bg-emerald-400 transition-colors"
            >
              Ouvrir
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
