import React, { useEffect, useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { AnalysisDataPoint } from '../types';
import { analyzeStoryArc } from '../services/geminiService';
import { Button } from './Button';
import { BarChart3, RefreshCw } from 'lucide-react';

interface AnalysisViewProps {
  storyText: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ storyText }) => {
  const [data, setData] = useState<AnalysisDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const handleAnalyze = async () => {
    if (!storyText.trim()) return;
    setIsLoading(true);
    try {
      const result = await analyzeStoryArc(storyText);
      setData(result);
      setHasAnalyzed(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Story Arc Analysis</h2>
          <p className="text-slate-500">Visualize the emotional beat and pacing of your narrative.</p>
        </div>
        <Button onClick={handleAnalyze} isLoading={isLoading} disabled={storyText.length < 50}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          {hasAnalyzed ? 'Re-Analyze' : 'Analyze Story'}
        </Button>
      </div>

      {!hasAnalyzed && !isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
          <BarChart3 size={48} className="mb-4 opacity-50" />
          <p>Click "Analyze Story" to generate insights.</p>
          {storyText.length < 50 && <p className="text-sm text-red-400 mt-2">Write at least 50 characters first.</p>}
        </div>
      )}

      {isLoading && !hasAnalyzed && (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p>Reading your masterpiece...</p>
        </div>
      )}

      {hasAnalyzed && data.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1">
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold mb-6 text-slate-700">Tension & Sentiment</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="segment" tick={{fontSize: 10}} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="tension" stroke="#ef4444" strokeWidth={2} dot={{r: 4}} name="Tension" />
                  <Line type="monotone" dataKey="sentiment" stroke="#3b82f6" strokeWidth={2} dot={{r: 4}} name="Sentiment" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold mb-6 text-slate-700">Narrative Pacing</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorPacing" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="segment" tick={{fontSize: 10}} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend />
                  <Area type="monotone" dataKey="pacing" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorPacing)" name="Pacing" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-2 bg-indigo-50 p-6 rounded-xl border border-indigo-100">
             <h3 className="text-md font-semibold text-indigo-900 mb-2">Structure Breakdown</h3>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {data.map((d, i) => (
                  <div key={i} className="bg-white p-3 rounded-lg text-sm shadow-sm">
                    <div className="font-bold text-slate-700 truncate" title={d.segment}>{d.segment}</div>
                    <div className="flex justify-between mt-2 text-xs text-slate-500">
                      <span>Ten: {d.tension}</span>
                      <span>Sen: {d.sentiment}</span>
                    </div>
                  </div>
                ))}
             </div>
          </div>

        </div>
      )}
    </div>
  );
};