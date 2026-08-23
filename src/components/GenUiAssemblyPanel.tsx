import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GenUiComponentSchema } from '../types';
import { playSoundEffect } from '../utils/soundEffects';
import { Sparkles, Check, Send, AlertCircle, BarChart3, ListCollapse, Grid, Eye } from 'lucide-react';

interface GenUiAssemblyPanelProps {
  schema: GenUiComponentSchema;
  soundEnabled: boolean;
  onActionComplete?: (message: string) => void;
}

export const GenUiAssemblyPanel: React.FC<GenUiAssemblyPanelProps> = ({
  schema,
  soundEnabled,
  onActionComplete,
}) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSoundEffect('confirm', soundEnabled);
    setFormSubmitted(true);
    if (onActionComplete) {
      onActionComplete(`Generative UI Form "${schema.title}" submitted successfully with data: ${JSON.stringify(formData)}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="bg-[#05080f]/90 border border-cyan-500/30 rounded-xl p-5 shadow-[0_0_30px_rgba(34,211,238,0.15)] backdrop-blur-xl relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/10 via-[#05080f] to-purple-950/10 pointer-events-none" />
      
      {/* Decorative scanline or light indicator */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-60 animate-pulse" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10 relative z-10">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded bg-cyan-950 border border-cyan-500/30">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-cyan-400 uppercase">
              GENERATIVE ASSEMBLY WIDGET ACTIVE
            </span>
            <h2 className="text-base font-serif text-white tracking-wide italic mt-0.5">
              {schema.title}
            </h2>
          </div>
        </div>
        <span className="text-[9px] font-mono bg-cyan-950 border border-cyan-500/30 text-cyan-300 px-2 py-0.5 rounded uppercase">
          Dynamic {schema.type}
        </span>
      </div>

      <div className="relative z-10 font-sans text-xs">
        <AnimatePresence mode="wait">
          {/* Form Widget */}
          {schema.type === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {formSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-6 text-center space-y-3"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase font-mono">Assembly Payload Dispatched</h4>
                    <p className="text-[11px] text-gray-400 mt-1 max-w-sm">
                      Form variables successfully compiled and routed to the central cognitive orchestrator.
                    </p>
                  </div>
                  <button
                    onClick={() => setFormSubmitted(false)}
                    className="mt-2 text-[10px] font-mono text-cyan-400 hover:text-cyan-300 underline"
                  >
                    Reset Form Workspace
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {schema.fields?.map((field) => (
                      <div key={field.name} className="flex flex-col space-y-1">
                        <label className="text-[10px] font-mono uppercase text-gray-400 tracking-wider">
                          {field.label}
                        </label>
                        {field.type === 'select' ? (
                          <select
                            onChange={(e) => handleInputChange(field.name, e.target.value)}
                            defaultValue={field.defaultValue || ''}
                            className="bg-black/40 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono"
                          >
                            <option value="" disabled>{field.placeholder || 'Select option...'}</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt} className="bg-[#05080f] text-white">
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type === 'number' ? 'number' : 'text'}
                            placeholder={field.placeholder}
                            defaultValue={field.defaultValue || ''}
                            onChange={(e) => handleInputChange(field.name, e.target.value)}
                            className="bg-black/40 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 placeholder:text-gray-600 font-mono"
                            required
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="bg-cyan-950/60 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-950 hover:border-cyan-400 px-4 py-2 rounded text-[11px] font-mono font-bold flex items-center space-x-1.5 shadow-[0_0_10px_rgba(34,211,238,0.2)] transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>SUBMIT COMPILING DATA</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          )}

          {/* Table Widget */}
          {schema.type === 'table' && (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="overflow-x-auto"
            >
              <table className="w-full text-left font-mono text-[10px] border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-cyan-400/80">
                    {schema.columns?.map((col) => (
                      <th key={col.key} className="pb-2 font-bold tracking-wider uppercase text-[9px]">
                        {col.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-gray-300">
                  {schema.data?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-cyan-950/15 transition-colors">
                      {schema.columns?.map((col) => (
                        <td key={col.key} className="py-2.5">
                          {row[col.key] !== undefined ? String(row[col.key]) : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {/* Chart Widget */}
          {schema.type === 'chart' && (
            <motion.div
              key="chart"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-end justify-between gap-2 h-32 pt-4 px-2 bg-black/20 rounded border border-white/5">
                {schema.data?.map((item, idx) => {
                  const values = Object.values(item).filter(v => typeof v === 'number') as number[];
                  const keys = Object.keys(item);
                  const labelKey = keys.find(k => typeof item[k] === 'string') || keys[0];
                  const value = values[0] || 0;
                  const max = Math.max(...(schema.data?.map(d => {
                    const vals = Object.values(d).filter(v => typeof v === 'number') as number[];
                    return vals[0] || 1;
                  }) || [1]));
                  const percentage = max > 0 ? (value / max) * 100 : 0;

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end">
                      <div className="relative w-full flex items-end justify-center h-full">
                        {/* Tooltip */}
                        <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[9px] px-1.5 py-0.5 rounded font-mono shadow-md z-25 pointer-events-none whitespace-nowrap">
                          {value}
                        </div>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${percentage}%` }}
                          transition={{ type: 'spring', stiffness: 100, delay: idx * 0.05 }}
                          className="w-4 sm:w-6 bg-gradient-to-t from-cyan-900/60 to-cyan-400 rounded-t-sm shadow-[0_0_12px_rgba(34,211,238,0.3)] hover:brightness-125 transition-all"
                        />
                      </div>
                      <span className="text-[9px] font-mono text-gray-500 mt-2 truncate w-full text-center">
                        {String(item[labelKey])}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Card Grid Widget */}
          {schema.type === 'card_grid' && (
            <motion.div
              key="card_grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {schema.cards?.map((card, i) => (
                <motion.div
                  key={i}
                  whileHover={{ y: -2 }}
                  className="bg-black/30 border border-white/5 rounded-lg p-3 flex flex-col justify-between space-y-1 hover:border-cyan-500/20 hover:bg-cyan-950/10 transition-all shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">
                      {card.badge || 'TELEMETRY'}
                    </span>
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-serif italic text-xs truncate">{card.title}</h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed mt-0.5">{card.description}</p>
                  </div>
                  {card.value && (
                    <div className="text-right text-sm font-mono font-bold text-cyan-400 pt-1 border-t border-white/5 mt-1">
                      {card.value}
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
