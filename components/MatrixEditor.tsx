
import React, { useMemo } from 'react';
import { Matrix, Item } from '../types';
import { SAATY_SCALE } from '../constants';
import { updateMatrixValue, calculateWeights, calculateConsistencyRatio } from '../utils/ahp';
import { AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';

interface MatrixEditorProps {
  items: Item[];
  matrix: Matrix;
  onChange: (newMatrix: Matrix) => void;
  title: string;
  description?: string;
  onNext?: () => void;
  onBack?: () => void; // Optional back button
  nextLabel?: string;
}

export const MatrixEditor: React.FC<MatrixEditorProps> = ({ 
  items, 
  matrix, 
  onChange, 
  title, 
  description,
  onNext,
  onNext: handleNext, // Alias for internal use if needed
  nextLabel = "Suivant",
  onBack
}) => {
  
  // Real-time calculations
  const weights = useMemo(() => calculateWeights(matrix), [matrix]);
  const cr = useMemo(() => calculateConsistencyRatio(matrix, weights), [matrix, weights]);
  
  const handleChange = (row: number, col: number, value: number) => {
    const newMatrix = updateMatrixValue(matrix, row, col, value);
    onChange(newMatrix);
  };

  const formatValue = (val: number) => {
    if (val >= 1) return val;
    return `1/${Math.round(1/val)}`;
  };

  // Find label for dropdown
  const getLabel = (val: number) => {
     const option = SAATY_SCALE.find(o => Math.abs(o.value - val) < 0.001);
     return option ? option.label : val;
  };

  return (
    <div className="animate-fadeIn space-y-8">
      
      {/* Matrix Card */}
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-200">
           <h3 className="text-xl font-bold text-slate-800">{title}</h3>
           {description && <p className="text-slate-500 mt-1">{description}</p>}
        </div>

        <div className="overflow-x-auto p-6">
          <table className="min-w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="p-3 bg-slate-200 text-slate-700 font-bold border border-slate-300 text-left min-w-[150px]">
                  CRITÈRES / OPTIONS
                </th>
                {items.map((item) => (
                  <th key={item.id} className="p-3 bg-slate-200 text-slate-700 font-bold border border-slate-300 text-center min-w-[100px]" title={item.name}>
                    {item.name.length > 15 ? item.name.substring(0, 12) + '...' : item.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((rowItem, rowIndex) => (
                <tr key={rowItem.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-bold text-slate-800 bg-slate-100 border border-slate-300">
                    {rowItem.name}
                  </td>
                  {items.map((colItem, colIndex) => {
                    const isDiagonal = rowIndex === colIndex;
                    const isUpper = colIndex > rowIndex;
                    const value = matrix[rowIndex][colIndex];

                    if (isDiagonal) {
                      return (
                        <td key={colItem.id} className="p-2 text-center bg-slate-200 text-slate-400 font-bold border border-slate-300 select-none">
                          1
                        </td>
                      );
                    }

                    if (isUpper) {
                      return (
                        <td key={colItem.id} className="p-2 text-center border border-slate-300 bg-white">
                          <select
                            value={value}
                            onChange={(e) => handleChange(rowIndex, colIndex, parseFloat(e.target.value))}
                            className="w-full p-2 rounded border-none bg-transparent focus:ring-0 cursor-pointer font-medium text-slate-700 text-center hover:bg-slate-50"
                            style={{ textAlignLast: 'center' }}
                          >
                            {SAATY_SCALE.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.value >= 1 
                                  ? `${opt.value} - ${opt.label.split('-')[1].trim()}` 
                                  : `1/${Math.round(1/opt.value)} - ${opt.label.split('-')[1].trim()}`}
                              </option>
                            ))}
                          </select>
                        </td>
                      );
                    }

                    // Lower triangle
                    return (
                      <td key={colItem.id} className="p-2 text-center text-slate-500 bg-slate-50 border border-slate-300 italic">
                        {formatValue(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analysis Dashboard (Weights & CR) */}
      <div className="grid md:grid-cols-2 gap-8">
         {/* Weights Panel */}
         <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
            <h4 className="font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Poids Calculés</h4>
            <div className="space-y-4">
               {items.map((item, idx) => (
                  <div key={item.id}>
                     <div className="flex justify-between text-sm font-medium mb-1">
                        <span className="text-slate-700">{item.name}</span>
                        <span className="text-indigo-600">{(weights[idx] * 100).toFixed(1)}%</span>
                     </div>
                     <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div 
                           className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" 
                           style={{ width: `${weights[idx] * 100}%` }}
                        ></div>
                     </div>
                  </div>
               ))}
            </div>
         </div>

         {/* CR Panel */}
         <div className="bg-slate-100 p-6 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center relative overflow-hidden">
             {/* Background decorative chart line */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
               <svg width="100%" height="100%">
                  <path d="M0,100 Q50,50 100,80 T200,20" fill="none" stroke="currentColor" strokeWidth="2" />
               </svg>
            </div>

            <div className="font-bold text-slate-600 mb-2 z-10">Ratio de Cohérence (CR)</div>
            
            <div className={`text-5xl font-extrabold mb-3 transition-colors z-10 ${cr > 0.1 ? 'text-red-500' : 'text-green-500'}`}>
               {cr.toFixed(3)}
            </div>
            
            <div className={`text-sm font-bold px-3 py-1 rounded-full z-10 ${cr > 0.1 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
               {cr > 0.1 ? "Incohérence détectée" : "Excellente cohérence"}
            </div>

            <p className="text-xs text-slate-500 mt-4 max-w-xs z-10 leading-relaxed">
               {cr > 0.1 
                  ? "Un ratio supérieur à 0.10 indique des contradictions dans vos jugements. Essayez d'ajuster vos comparaisons." 
                  : "Un ratio inférieur à 0.10 indique que vos jugements sont logiques et non contradictoires."}
            </p>
         </div>
      </div>

      {/* Navigation Actions */}
      <div className="flex justify-end pt-4">
         {onNext && (
            <button 
               onClick={onNext}
               className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all flex items-center gap-2 transform active:scale-95"
            >
               {nextLabel} <ArrowRight size={20} />
            </button>
         )}
      </div>
    </div>
  );
};
