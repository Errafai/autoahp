import React, { useState, useMemo } from 'react';
import { Item, Matrix, AhpData, AhpResult } from './types';
import { createMatrix, calculateWeights, calculateConsistencyRatio, calculateGlobalScores } from './utils/ahp';
import { MatrixEditor } from './components/MatrixEditor';
import { StepIndicator } from './components/StepIndicator';
import { LoginPage } from './components/LoginPage';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Trash2, Plus, AlertTriangle, CheckCircle, ChevronRight, ChevronLeft, RefreshCw, LogOut, ArrowRight, Brain, User, PenTool, Printer } from 'lucide-react';

// Steps definition in French
const STEPS = ['Objectif', 'Structure', 'Comparaison Critères', 'Comparaison Alternatives', 'Résultats'];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [step, setStep] = useState(0);
  
  // Track which criterion we are currently comparing alternatives for
  const [currentAltCritIndex, setCurrentAltCritIndex] = useState(0);
  
  // Data State
  const [goal, setGoal] = useState('');
  
  const [criteria, setCriteria] = useState<Item[]>([
    { id: 'c1', name: 'Prix' },
    { id: 'c2', name: 'Qualité produit' },
    { id: 'c3', name: 'Délai de livraison' },
    { id: 'c4', name: 'Fiabilité financière' }
  ]);
  
  const [alternatives, setAlternatives] = useState<Item[]>([
    { id: 'a1', name: 'Fournisseur Alpha' },
    { id: 'a2', name: 'Fournisseur Bêta' },
    { id: 'a3', name: 'Fournisseur Gamma' }
  ]);

  const [criteriaMatrix, setCriteriaMatrix] = useState<Matrix>(createMatrix(4));
  const [altMatrices, setAltMatrices] = useState<Record<string, Matrix>>({
    'c1': createMatrix(3),
    'c2': createMatrix(3),
    'c3': createMatrix(3),
    'c4': createMatrix(3)
  });

  // --- Handlers ---

  const addCriterion = () => {
    const newId = `c${Date.now()}`;
    const newCrit = { id: newId, name: `Critère ${criteria.length + 1}` };
    setCriteria([...criteria, newCrit]);
    
    // Reset criteria matrix
    setCriteriaMatrix(createMatrix(criteria.length + 1));
    
    // Initialize matrix for this new criterion
    setAltMatrices(prev => ({
      ...prev,
      [newId]: createMatrix(alternatives.length)
    }));
  };

  const removeCriterion = (id: string) => {
    if (criteria.length <= 2) return;
    const newCriteria = criteria.filter(c => c.id !== id);
    setCriteria(newCriteria);
    setCriteriaMatrix(createMatrix(newCriteria.length));
    
    // Remove from alt matrices
    const newAltMatrices = { ...altMatrices };
    delete newAltMatrices[id];
    setAltMatrices(newAltMatrices);
  };

  const addAlternative = () => {
    const newId = `a${Date.now()}`;
    const newAlt = { id: newId, name: `Alternative ${alternatives.length + 1}` };
    setAlternatives([...alternatives, newAlt]);
    
    // Reset all alternative matrices as dimensions changed
    const newAltMatrices: Record<string, Matrix> = {};
    criteria.forEach(c => {
      newAltMatrices[c.id] = createMatrix(alternatives.length + 1);
    });
    setAltMatrices(newAltMatrices);
  };

  const removeAlternative = (id: string) => {
    if (alternatives.length <= 2) return;
    const newAlts = alternatives.filter(a => a.id !== id);
    setAlternatives(newAlts);
    
    // Reset matrices
    const newAltMatrices: Record<string, Matrix> = {};
    criteria.forEach(c => {
      newAltMatrices[c.id] = createMatrix(newAlts.length);
    });
    setAltMatrices(newAltMatrices);
  };

  const updateCriterionName = (id: string, name: string) => {
    setCriteria(criteria.map(c => c.id === id ? { ...c, name } : c));
  };

  const updateAlternativeName = (id: string, name: string) => {
    setAlternatives(alternatives.map(a => a.id === id ? { ...a, name } : a));
  };

  const handlePrint = () => {
    const originalTitle = document.title;
    // Set a descriptive filename for the PDF save dialog
    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    document.title = `AutoAHP_Rapport_${dateStr}`;
    
    window.print();
    
    // Restore the original title after a short delay
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  // --- Navigation Logic ---

  const handleNext = () => {
    // Step 2: Criteria Comparison
    if (step === 2) {
      setStep(3);
      setCurrentAltCritIndex(0); // Start from first criterion
    }
    // Step 3: Alternatives Comparison
    else if (step === 3) {
      if (currentAltCritIndex < criteria.length - 1) {
        // Move to next criterion
        setCurrentAltCritIndex(prev => prev + 1);
      } else {
        // All criteria done, go to results
        setStep(4);
      }
    }
    // Other steps
    else {
      setStep(prev => Math.min(4, prev + 1));
    }
  };

  const handleBack = () => {
    // Step 3: Alternatives Comparison
    if (step === 3) {
       if (currentAltCritIndex > 0) {
          // Go back to previous criterion
          setCurrentAltCritIndex(prev => prev - 1);
       } else {
          // Go back to Criteria Comparison
          setStep(2);
       }
    } 
    // Other steps
    else {
       setStep(prev => Math.max(0, prev - 1));
    }
  };

  // --- Calculations ---

  const results: AhpResult | null = useMemo(() => {
    if (step !== 4) return null;

    const critWeights = calculateWeights(criteriaMatrix);
    const critCR = calculateConsistencyRatio(criteriaMatrix, critWeights);

    const altScores: Record<string, number[]> = {};
    const altCRs: Record<string, number> = {};

    criteria.forEach(c => {
      const mat = altMatrices[c.id];
      const w = calculateWeights(mat);
      altScores[c.id] = w;
      altCRs[c.id] = calculateConsistencyRatio(mat, w);
    });

    const global = calculateGlobalScores(critWeights, altScores, criteria.map(c => c.id));

    return {
      criteriaWeights: critWeights,
      alternativeScores: altScores,
      globalScores: global,
      criteriaCR: critCR,
      alternativeCRs: altCRs
    };
  }, [step, criteria, alternatives, criteriaMatrix, altMatrices]);


  // --- Render Steps ---

  const renderGoal = () => (
    <div className="flex flex-col items-center justify-center min-h-[400px] animate-fadeIn">
       <div className="bg-white p-10 rounded-xl shadow-lg border border-slate-100 w-full max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Quel est votre objectif ?</h2>
          <p className="text-slate-500 mb-8">Définissez clairement la décision que vous devez prendre.</p>
          
          <div className="relative mb-8">
             <textarea 
               value={goal}
               onChange={(e) => setGoal(e.target.value)}
               className="w-full h-32 p-4 text-lg border border-slate-300 rounded-lg focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all resize-none"
               placeholder="Ex: Choisir le meilleur fournisseur pour l'année 2025..."
             />
             <div className="absolute bottom-3 right-3 pointer-events-none">
                <PenTool size={16} className="text-slate-300" />
             </div>
          </div>
          
          <div className="flex justify-end">
             <button 
               onClick={() => setStep(1)}
               disabled={!goal.trim()}
               className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all disabled:opacity-50 disabled:shadow-none"
             >
               <PenTool size={18} /> Générer la structure
             </button>
          </div>
       </div>
    </div>
  );

  const renderStructure = () => (
    <div className="animate-fadeIn">
      <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-8">Validation de la structure</h2>
        
        <div className="grid md:grid-cols-2 gap-12">
          {/* Criteria Column */}
          <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-100">
             <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                   <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                   <h3 className="font-bold text-slate-800">Critères</h3>
                </div>
                <button onClick={addCriterion} className="text-xs flex items-center gap-1 bg-white border border-indigo-200 text-indigo-600 px-3 py-1.5 rounded hover:bg-indigo-50 transition-colors shadow-sm">
                  <Plus size={14} /> Ajouter
                </button>
             </div>
             
             <div className="space-y-3">
               {criteria.map((c) => (
                 <div key={c.id} className="group relative">
                   <input 
                     value={c.name}
                     onChange={(e) => updateCriterionName(c.id, e.target.value)}
                     className="w-full p-3 pr-10 bg-white border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all shadow-sm"
                   />
                   <button 
                     onClick={() => removeCriterion(c.id)}
                     disabled={criteria.length <= 2}
                     className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-red-500 disabled:opacity-0 transition-all p-1"
                   >
                     <Trash2 size={16} />
                   </button>
                 </div>
               ))}
             </div>
          </div>

          {/* Alternatives Column */}
          <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-100">
             <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                   <div className="w-1 h-6 bg-purple-500 rounded-full"></div>
                   <h3 className="font-bold text-slate-800">Alternatives</h3>
                </div>
                <button onClick={addAlternative} className="text-xs flex items-center gap-1 bg-white border border-indigo-200 text-indigo-600 px-3 py-1.5 rounded hover:bg-indigo-50 transition-colors shadow-sm">
                  <Plus size={14} /> Ajouter
                </button>
             </div>
             
             <div className="space-y-3">
               {alternatives.map((a) => (
                 <div key={a.id} className="group relative">
                   <input 
                     value={a.name}
                     onChange={(e) => updateAlternativeName(a.id, e.target.value)}
                     className="w-full p-3 pr-10 bg-white border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all shadow-sm"
                   />
                   <button 
                     onClick={() => removeAlternative(a.id)}
                     disabled={alternatives.length <= 2}
                     className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-red-500 disabled:opacity-0 transition-all p-1"
                   >
                     <Trash2 size={16} />
                   </button>
                 </div>
               ))}
             </div>
          </div>
        </div>

        {/* Footer Navigation within Card */}
        <div className="flex justify-between items-center mt-10 pt-6 border-t border-slate-100">
           <button onClick={() => setStep(0)} className="text-slate-500 hover:text-slate-800 font-medium flex items-center gap-2">
             <ChevronLeft size={18} /> Retour
           </button>
           <button 
             onClick={handleNext}
             className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all flex items-center gap-2"
           >
             Commencer les comparaisons <ArrowRight size={18} />
           </button>
        </div>
      </div>
    </div>
  );

  const renderCriteriaCompare = () => (
    <div className="animate-fadeIn">
      {/* Navigation Header for Context */}
      <div className="mb-6 flex items-center text-sm text-slate-500">
        <button onClick={handleBack} className="hover:text-indigo-600 flex items-center gap-1">
          <ChevronLeft size={16} /> Retour
        </button>
        <span className="mx-2">/</span>
        <span className="text-slate-800 font-medium">Comparaison des Critères</span>
      </div>

      <MatrixEditor 
        title="Matrice des Critères"
        description={`Par rapport à l'objectif : "${goal || 'Objectif global'}", quel critère est le plus important ?`}
        items={criteria}
        matrix={criteriaMatrix}
        onChange={setCriteriaMatrix}
        onNext={handleNext}
        nextLabel="Suivant : Comparer les Alternatives"
      />
    </div>
  );

  const renderAlternativesCompare = () => {
    const currentCrit = criteria[currentAltCritIndex];
    const isLast = currentAltCritIndex === criteria.length - 1;

    return (
      <div className="animate-fadeIn">
        {/* Navigation Header for Context */}
        <div className="mb-6 flex items-center justify-between">
           <div className="flex items-center text-sm text-slate-500">
            <button onClick={handleBack} className="hover:text-indigo-600 flex items-center gap-1">
              <ChevronLeft size={16} /> Retour
            </button>
            <span className="mx-2">/</span>
            <span className="text-slate-800 font-medium">Alternatives ({currentAltCritIndex + 1}/{criteria.length})</span>
           </div>
           <div className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Critère en cours : {currentCrit.name}
           </div>
        </div>

        <MatrixEditor
          key={currentCrit.id} // Key ensures component remounts cleanly for new matrix
          title={`Comparaison : ${currentCrit.name}`}
          description={`Par rapport au critère "${currentCrit.name}", quelle alternative est préférable ?`}
          items={alternatives}
          matrix={altMatrices[currentCrit.id] || createMatrix(alternatives.length)}
          onChange={(newMat) => setAltMatrices(prev => ({ ...prev, [currentCrit.id]: newMat }))}
          onNext={handleNext}
          nextLabel={isLast ? "Voir les Résultats" : `Suivant : ${criteria[currentAltCritIndex + 1]?.name}`}
        />
      </div>
    );
  };

  const renderResults = () => {
    if (!results) return <div>Calcul en cours...</div>;

    const dataGlobal = alternatives.map((a, idx) => ({
      name: a.name,
      score: results.globalScores[idx],
      fill: '#4f46e5'
    })).sort((a, b) => b.score - a.score);

    const dataCriteria = criteria.map((c, idx) => ({
      name: c.name,
      value: results.criteriaWeights[idx]
    }));

    // Vibrant colors: Sky Blue, Violet, Emerald, Amber, Rose
    const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e'];

    return (
      <div className="space-y-8 animate-fadeIn">
        
        {/* Navigation Header */}
        <div className="mb-4 flex items-center text-sm text-slate-500 no-print">
            <button onClick={() => { setStep(3); setCurrentAltCritIndex(criteria.length - 1); }} className="hover:text-indigo-600 flex items-center gap-1">
              <ChevronLeft size={16} /> Retour aux comparaisons
            </button>
        </div>

        {/* Top Summary */}
        <div className="bg-indigo-600 text-white p-8 rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-center break-inside-avoid">
          <div>
            <div className="flex items-center gap-2 mb-2 opacity-80 text-xs uppercase tracking-wider font-bold">
               <Brain size={12} className="text-white" /> Rapport d'Analyse
            </div>
            <h2 className="text-2xl font-bold mb-2">Décision Recommandée</h2>
            <p className="text-indigo-100 opacity-90 text-lg">
              La meilleure alternative est <span className="font-bold bg-white text-indigo-700 px-2 py-1 rounded">{dataGlobal[0].name}</span> avec un score de {(dataGlobal[0].score * 100).toFixed(2)}%.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-4 no-print">
             {/* Print Option - Optimized for Saving */}
             <button 
                onClick={handlePrint} 
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
             >
                <Printer size={16} /> Imprimer / PDF
             </button>
             <button 
                onClick={() => setStep(0)} 
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-100 transition-colors flex items-center gap-2"
             >
                <RefreshCw size={16} /> Nouvelle analyse
             </button>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 break-inside-avoid">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Classement Final</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataGlobal} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 1]} hide />
                  <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
                  <Tooltip formatter={(val: number) => `${(val * 100).toFixed(2)}%`} />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                    {dataGlobal.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#4f46e5' : '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 break-inside-avoid">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Poids des Critères</h3>
            <div className="h-[300px] w-full flex justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dataCriteria}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {dataCriteria.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => `${(val * 100).toFixed(2)}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Detailed Table */}
        <div className="bg-white overflow-hidden rounded-xl shadow-sm border border-slate-200 break-inside-avoid">
           <table className="min-w-full text-sm">
             <thead className="bg-slate-50 border-b border-slate-200">
               <tr>
                 <th className="p-4 text-left font-semibold text-slate-700">Alternative</th>
                 {criteria.map((c, i) => (
                   <th key={c.id} className="p-4 text-right font-semibold text-slate-700">
                     {c.name} <span className="block text-xs font-normal text-slate-500">{(results.criteriaWeights[i] * 100).toFixed(1)}%</span>
                   </th>
                 ))}
                 <th className="p-4 text-right font-bold text-indigo-700 bg-indigo-50">Score Total</th>
               </tr>
             </thead>
             <tbody>
               {alternatives.map((a, altIdx) => (
                 <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50">
                   <td className="p-4 font-medium text-slate-800">{a.name}</td>
                   {criteria.map(c => (
                     <td key={c.id} className="p-4 text-right text-slate-600">
                       {(results.alternativeScores[c.id][altIdx] * 100).toFixed(2)}%
                     </td>
                   ))}
                   <td className="p-4 text-right font-bold text-indigo-700 bg-indigo-50">
                     {(results.globalScores[altIdx] * 100).toFixed(2)}%
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      </div>
    );
  };

  const renderMainContent = () => (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-lg shadow-sm">
               <Brain size={24} />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800">AutoAHP</h1>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="text-right hidden sm:block">
               <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Utilisateur</div>
               <div className="text-sm font-semibold text-slate-600">ENSA Safi</div>
             </div>
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold border-2 border-white shadow-sm">
                   U
                </div>
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                  title="Déconnexion"
                >
                  <LogOut size={20} />
                </button>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 flex-1 w-full">
        <div className="mb-10 no-print">
          {step > 1 && (
            <StepIndicator 
              currentStep={step} 
              totalSteps={5} 
              stepNames={STEPS} 
              onStepClick={(i) => {
                 setStep(i);
                 if (i === 3) setCurrentAltCritIndex(0); // Reset alt index if jumping to step 3
              }} 
            />
          )}
        </div>

        <div className="min-h-[400px]">
          {step === 0 && renderGoal()}
          {step === 1 && renderStructure()}
          {step === 2 && renderCriteriaCompare()}
          {step === 3 && renderAlternativesCompare()}
          {step === 4 && renderResults()}
        </div>
      </main>
      
      {/* Footer */}
      <footer className="mt-20 bg-white border-t border-slate-200 py-8 no-print">
         <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3 opacity-60">
              <div className="bg-slate-800 text-white p-1.5 rounded-full">
                <Brain size={12} />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-sm">AutoAHP <span className="text-slate-400 font-normal">v1.0</span></div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">SYSTÈME D'AIDE À LA DÉCISION</div>
              </div>
            </div>
            
            <div className="text-center text-xs text-slate-500 font-medium">
               © 2025 <span className="text-slate-800 font-bold">Oussama Aherbil</span> - ENSA Safi. Tous droits réservés.
            </div>
            
            <div className="flex gap-6 text-xs text-slate-500 font-medium">
               <a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a>
               <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
               <a href="#" className="hover:text-indigo-600 transition-colors">Mentions Légales</a>
            </div>
         </div>
      </footer>
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
      
      {!isLoggedIn ? (
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
      ) : (
        renderMainContent()
      )}
    </>
  );
}