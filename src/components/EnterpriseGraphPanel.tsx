import React, { useState, useEffect } from 'react';
import { Network, Database, ShieldCheck, Mail, Calendar, FileText, CheckCircle, Search, Activity } from 'lucide-react';
import { EnterpriseGraphTelemetry, JarvisSettings, GraphEvent } from '../types';
import { enterpriseGraphEngine } from '../utils/enterpriseGraphEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface EnterpriseGraphPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const EnterpriseGraphPanel: React.FC<EnterpriseGraphPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<EnterpriseGraphTelemetry>(enterpriseGraphEngine.getTelemetry());
  const [searchQuery, setSearchQuery] = useState('Q3 Architecture');
  const [searchResult, setSearchResult] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const unsub = enterpriseGraphEngine.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleAuth = () => {
    playSoundEffect('click', soundEnabled);
    enterpriseGraphEngine.authenticate();
  };

  const handleSearch = async () => {
    if (isSearching || !searchQuery) return;
    setIsSearching(true);
    setSearchResult('Searching Enterprise Graph...');
    playSoundEffect('click', soundEnabled);
    
    const res = await enterpriseGraphEngine.crossReferenceContext(searchQuery);
    setSearchResult(res);
    setIsSearching(false);
    playSoundEffect('confirm', soundEnabled);
  };

  const getEventIcon = (eventTitle: string) => {
    if (eventTitle.toLowerCase().includes('email')) return <Mail className="w-3.5 h-3.5" />;
    if (eventTitle.toLowerCase().includes('sync') || eventTitle.toLowerCase().includes('meeting')) return <Calendar className="w-3.5 h-3.5" />;
    return <FileText className="w-3.5 h-3.5" />;
  };

  return (
    <div className="bg-[#0f0f15]/95 border border-indigo-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-indigo-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-950/80 border border-indigo-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <Network className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 13: Enterprise Graph Orchestration
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 border border-indigo-500/50 text-indigo-300">
                OAuth 2.0
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Microsoft Graph & Google Workspace Integration
            </p>
          </div>
        </div>
        
        {telemetry.connectionState === 'UNAUTHORIZED' && (
           <button
             onClick={handleAuth}
             className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono transition-colors"
           >
             Authenticate
           </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5">
        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Connection State</span>
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className={`text-sm font-bold font-mono ${telemetry.connectionState === 'CONNECTED' ? 'text-emerald-400' : 'text-indigo-300'}`}>
            {telemetry.connectionState}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            {telemetry.activeProvider}
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>OAuth Tokens</span>
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-sm font-bold font-mono text-indigo-300">
            {telemetry.oauthTokensValid ? 'VALID' : 'INVALID'}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Refresh Token Active
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Synced Items</span>
            <Database className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.syncedItemsCount.toLocaleString()}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1 truncate">
            Last: {telemetry.lastSyncTime ? new Date(telemetry.lastSyncTime).toLocaleTimeString() : 'N/A'}
          </div>
        </div>
        
        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Graph Events</span>
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.recentContextualEvents.length}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Active context nodes
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
        <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3">
          <div className="font-bold text-gray-300 uppercase text-[10px] border-b border-white/10 pb-2">Cross-Reference Search</div>
          
          <div className="flex space-x-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Graph..."
              className="flex-1 bg-black/40 border border-indigo-500/30 rounded px-3 py-2 text-indigo-100 outline-none focus:border-indigo-500 transition-colors"
              disabled={isSearching || telemetry.connectionState !== 'CONNECTED'}
            />
            <button
              onClick={handleSearch}
              disabled={isSearching || telemetry.connectionState !== 'CONNECTED' || !searchQuery}
              className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-4 py-2 rounded border border-indigo-500/50 flex items-center justify-center disabled:opacity-50 transition-colors"
            >
              {isSearching ? <Activity className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </button>
          </div>

          {searchResult && (
            <div className="p-3 bg-indigo-950/30 border border-indigo-500/30 rounded text-indigo-200 break-words">
              {searchResult}
            </div>
          )}
        </div>
        
        <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3">
           <div className="font-bold text-gray-300 uppercase text-[10px] border-b border-white/10 pb-2">Recent Contextual Events</div>
           
           <div className="space-y-2 overflow-y-auto max-h-32 pr-2">
             {telemetry.recentContextualEvents.length > 0 ? telemetry.recentContextualEvents.map((evt, i) => (
               <div key={evt.id} className="flex items-start justify-between p-2 bg-black/40 border border-white/5 rounded">
                  <div className="flex items-start space-x-2">
                     <div className="mt-0.5 text-indigo-400">
                        {getEventIcon(evt.title)}
                     </div>
                     <div>
                        <div className="font-bold text-gray-200 line-clamp-1">{evt.title}</div>
                        <div className="text-[9px] text-gray-500">{evt.provider}</div>
                     </div>
                  </div>
                  <div className="text-right">
                     <div className="text-[9px] text-emerald-400">{(evt.relevanceScore * 100).toFixed(0)}% Match</div>
                     <div className="text-[9px] text-gray-500">{new Date(evt.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                  </div>
               </div>
             )) : (
               <div className="text-gray-500 text-center py-4">No events in current context.</div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};
