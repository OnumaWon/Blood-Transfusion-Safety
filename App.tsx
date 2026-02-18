
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  BarChart3, 
  Upload, 
  Activity, 
  AlertTriangle, 
  FileText, 
  Search,
  CheckCircle2,
  BrainCircuit,
  Settings,
  Edit2,
  X,
  Save,
  Filter,
  Calendar,
  ChevronDown,
  LayoutGrid,
  ClipboardList,
  Sparkles
} from 'lucide-react';
import { DashboardData, KPIIndicator, MonthlyData } from './types';
import { DATA_2568, DATA_2569, ENGLISH_MONTHS } from './constants';
import IndicatorChart from './components/IndicatorChart';
import ChatInterface from './components/ChatInterface';
import { analyzeDashboardData } from './services/gemini';

const App: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<2568 | 2569>(2569);
  const [selectedMonth, setSelectedMonth] = useState<string | 'All'>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDiagnosticSidebarOpen, setIsDiagnosticSidebarOpen] = useState(false);
  const [data68, setData68] = useState<DashboardData>(DATA_2568);
  const [data69, setData69] = useState<DashboardData>(DATA_2569);
  
  const data = useMemo(() => selectedYear === 2568 ? data68 : data69, [selectedYear, data68, data69]);

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'All' | 'Incidence' | 'Tracer' | 'MR Audit'>('All');
  
  const [editingIndicator, setEditingIndicator] = useState<KPIIndicator | null>(null);
  const [tempThreshold, setTempThreshold] = useState<number>(0);

  const performAnalysis = useCallback(async (currentData: DashboardData) => {
    setIsAnalyzing(true);
    const analysis = await analyzeDashboardData(currentData);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  }, []);

  useEffect(() => {
    performAnalysis(data);
  }, [selectedYear, data, performAnalysis]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("File uploaded:", e.target.files?.[0]?.name);
    // Simulation: Update one indicator to show responsiveness
    const updateFunc = selectedYear === 2568 ? setData68 : setData69;
    updateFunc(prev => {
      const newData = { ...prev };
      const targetIdx = newData.indicators.findIndex(i => i.id === 9);
      if (targetIdx !== -1) {
        newData.indicators[targetIdx].totalAverage = 75.5;
      }
      return newData;
    });
    performAnalysis(data);
  };

  const getStatusColor = (value: number, threshold: number, interpretation: string) => {
    const isGood = interpretation === 'Higher is better' 
      ? value >= threshold
      : value <= threshold;
    return isGood ? 'text-emerald-600' : 'text-rose-600';
  };

  const getHistoricalTextColor = (value: string, target: number) => {
    if (!value || value === 'N/A') return 'text-slate-400';
    if (value.includes('%')) {
      const pct = parseFloat(value);
      return pct >= target ? 'text-emerald-600' : 'text-rose-600';
    }
    return 'text-slate-700';
  };

  const openEditModal = (indicator: KPIIndicator) => {
    setEditingIndicator(indicator);
    setTempThreshold(indicator.threshold);
  };

  const handleSaveThreshold = () => {
    if (!editingIndicator) return;
    const updateFunc = selectedYear === 2568 ? setData68 : setData69;
    updateFunc(prev => ({
      ...prev,
      indicators: prev.indicators.map(ind => 
        ind.id === editingIndicator.id ? { ...ind, threshold: tempThreshold } : ind
      )
    }));
    setEditingIndicator(null);
  };

  const filteredIndicators = useMemo(() => {
    let result = data.indicators;
    if (selectedTypeFilter !== 'All') {
      result = result.filter(ind => ind.type === selectedTypeFilter);
    }
    return result;
  }, [data.indicators, selectedTypeFilter]);

  // Helper to calculate specific indicator values (single month or YTD)
  const getIndicatorDisplayValue = (indicator: KPIIndicator) => {
    if (selectedMonth === 'All') {
      const totalNum = indicator.data.reduce((acc, d) => acc + (d.numerator || 0), 0);
      const totalDenom = indicator.data.reduce((acc, d) => acc + (d.denominator || 0), 0);
      const val = totalDenom > 0 ? (totalNum / totalDenom) * 100 : indicator.totalAverage;
      return {
        value: Number(val.toFixed(2)),
        numerator: totalNum,
        denominator: totalDenom,
        isYTD: true
      };
    } else {
      const monthLabel = `${selectedMonth} ${selectedYear - 2500}`;
      const found = indicator.data.find(d => d.month === monthLabel);
      return {
        value: found?.value || 0,
        numerator: found?.numerator,
        denominator: found?.denominator,
        isYTD: false
      };
    }
  };

  const stats = useMemo(() => {
    const yearSuffix = selectedYear - 2500;
    
    if (selectedMonth === 'All') {
      const totalPatients = data.patientCount.reduce((acc, d) => acc + d.value, 0);
      const totalUnits = data.bloodUnits.reduce((acc, d) => acc + d.value, 0);
      const avgCompliance = (data.indicators.reduce((acc, ind) => acc + ind.totalAverage, 0) / data.indicators.length).toFixed(1);
      
      return { 
        patientLabel: `YTD Total`, 
        patients: totalPatients, 
        unitsLabel: `YTD Total`, 
        units: totalUnits,
        compliance: avgCompliance
      };
    } else {
      const monthLabel = `${selectedMonth} ${yearSuffix}`;
      const patientMonth = data.patientCount.find(d => d.month === monthLabel);
      const unitMonth = data.bloodUnits.find(d => d.month === monthLabel);
      
      const monthIndicators = data.indicators.map(ind => ind.data.find(d => d.month === monthLabel)?.value || 0);
      const monthCompliance = (monthIndicators.reduce((acc, val) => acc + val, 0) / monthIndicators.length).toFixed(1);

      return { 
        patientLabel: monthLabel, 
        patients: patientMonth?.value || 0, 
        unitsLabel: monthLabel, 
        units: unitMonth?.value || 0,
        compliance: monthCompliance
      };
    }
  }, [data, selectedMonth, selectedYear]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
            title="YTD Historical Summary"
          >
            <LayoutGrid size={24} />
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Activity size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">HemoGuard Analytics</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Blood Safety Control System</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {[2568, 2569].map(y => (
                <button 
                  key={y}
                  onClick={() => { setSelectedYear(y as 2568 | 2569); setSelectedMonth('All'); }}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${selectedYear === y ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {y}
                </button>
              ))}
            </div>

            <div className="relative group">
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none bg-slate-100 border border-slate-200 rounded-xl px-4 py-1.5 pr-10 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer hover:bg-slate-200 transition-colors"
              >
                <option value="All">All Months (YTD)</option>
                {ENGLISH_MONTHS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 mx-2"></div>
          
          <button 
            onClick={() => setIsDiagnosticSidebarOpen(true)}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all shadow-md active:scale-95"
          >
            <Sparkles size={18} className="text-amber-400" />
            <span className="text-sm font-semibold">AI Diagnostic</span>
          </button>

          <label className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer transition-all shadow-md active:scale-95">
            <Upload size={18} />
            <span className="text-sm font-semibold">Upload</span>
            <input type="file" className="hidden" accept=".xlsx,.csv" onChange={handleFileUpload} />
          </label>
        </div>
      </header>

      {/* Left Sidebar: Historical YTD Table */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out bg-white shadow-2xl w-full lg:w-[85vw] overflow-hidden flex flex-col`}>
        <div className="bg-[#002060] p-6 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <ClipboardList size={28} />
            <h2 className="text-2xl font-bold tracking-tight">Year-to-Date Monitoring Summary</h2>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-8 bg-slate-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden min-w-[1200px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#002060] text-white">
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm w-[450px]">KPI monitor</th>
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm">Resource</th>
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm">Target</th>
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm">2565</th>
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm">2566</th>
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm">2567</th>
                  <th className="p-4 border border-[#002060] text-center font-bold text-sm bg-blue-800">2568 (YTD)</th>
                </tr>
              </thead>
              <tbody>
                {data68.indicators.map((ind, idx) => (
                  <tr key={ind.id} className={idx % 2 === 0 ? 'bg-[#dae3f3]' : 'bg-white hover:bg-slate-50 transition-colors'}>
                    <td className="p-4 border border-slate-300 text-sm font-semibold text-slate-800 leading-snug">{ind.name}</td>
                    <td className="p-4 border border-slate-300 text-xs text-center text-slate-600">{ind.source}</td>
                    <td className="p-4 border border-slate-300 text-sm text-center font-bold text-slate-900">{ind.threshold}{ind.unit === 'ครั้ง' ? '' : '%'}</td>
                    <td className={`p-4 border border-slate-300 text-xs text-center font-bold ${getHistoricalTextColor(ind.historical?.[2565]?.value || '', ind.threshold)}`}>{ind.historical?.[2565]?.value || 'N/A'}</td>
                    <td className={`p-4 border border-slate-300 text-xs text-center font-bold ${getHistoricalTextColor(ind.historical?.[2566]?.value || '', ind.threshold)}`}>{ind.historical?.[2566]?.value || 'N/A'}</td>
                    <td className={`p-4 border border-slate-300 text-xs text-center font-bold ${getHistoricalTextColor(ind.historical?.[2567]?.value || '', ind.threshold)}`}>{ind.historical?.[2567]?.value || 'N/A'}</td>
                    <td className={`p-4 border border-slate-300 text-xs text-center font-black bg-blue-50 ${getHistoricalTextColor(ind.historical?.[2568]?.value || '', ind.threshold)}`}>{ind.historical?.[2568]?.value || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Sidebar: Diagnostic Summary */}
      <div className={`fixed inset-y-0 right-0 z-50 transform ${isDiagnosticSidebarOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out bg-[#0f172a] shadow-2xl w-full lg:w-[500px] overflow-hidden flex flex-col border-l border-white/10`}>
        <div className="p-6 border-b border-white/10 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Sparkles size={20} />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">AI Diagnostic Summary</h2>
          </div>
          <button onClick={() => setIsDiagnosticSidebarOpen(false)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white/5 py-1.5 px-4 rounded-full w-fit">
            <Calendar size={12} />
            Analysis Date: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          
          {isAnalyzing ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-4 bg-white/10 rounded w-full"></div>
              <div className="h-4 bg-white/10 rounded w-11/12"></div>
              <div className="h-4 bg-white/10 rounded w-4/5"></div>
              <div className="h-32 bg-white/5 rounded-2xl w-full mt-10"></div>
              <div className="h-4 bg-white/10 rounded w-full"></div>
            </div>
          ) : (
            <div className="bg-white/5 p-6 rounded-3xl border border-white/10 text-sm text-slate-300 leading-relaxed whitespace-pre-line shadow-inner">
              {aiAnalysis || "Upload data to begin clinical safety analysis."}
            </div>
          )}

          <div className="p-6 bg-gradient-to-br from-blue-600/20 to-purple-600/10 border border-blue-500/20 rounded-3xl">
            <h4 className="font-bold text-blue-400 flex items-center gap-2 mb-3 text-sm">
              <BrainCircuit size={18} />
              Intelligent Insights
            </h4>
            <p className="text-xs text-blue-200/70 leading-relaxed">
              Our AI evaluates safety indicators against international accreditation standards (JCI/HA) to identify systemic risks before they result in patient harm.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-[1600px] mx-auto w-full space-y-8">
        
        {/* Banner Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <BarChart3 size={24} />
              </div>
            </div>
            <h3 className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Patients ({stats.patientLabel})</h3>
            <p className="text-3xl font-black text-slate-800">{stats.patients}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-rose-50 rounded-xl text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                <AlertTriangle size={24} />
              </div>
            </div>
            <h3 className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Incidences ({selectedMonth === 'All' ? 'YTD' : 'Monthly'})</h3>
            <p className="text-3xl font-black text-slate-800">0</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <CheckCircle2 size={24} />
              </div>
            </div>
            <h3 className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Compliance ({selectedMonth === 'All' ? 'YTD Avg' : 'Monthly'})</h3>
            <p className="text-3xl font-black text-slate-800">{stats.compliance}%</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-purple-50 rounded-xl text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <FileText size={24} />
              </div>
            </div>
            <h3 className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Blood Units ({stats.unitsLabel})</h3>
            <p className="text-3xl font-black text-slate-800">{stats.units}</p>
          </div>
        </div>

        {/* Indicator Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          <div className="xl:col-span-3 space-y-8">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between bg-slate-50/50 gap-4">
                <div className="flex items-center gap-2 bg-slate-200/50 p-1 rounded-xl">
                  {(['All', 'Incidence', 'Tracer', 'MR Audit'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedTypeFilter(filter)}
                      className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        selectedTypeFilter === filter ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Period: {selectedMonth === 'All' ? `Yearly 25${selectedYear-2500}` : `${selectedMonth} 25${selectedYear-2500}`}
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {filteredIndicators.map(indicator => {
                  const display = getIndicatorDisplayValue(indicator);
                  const isPercentage = indicator.unit === 'ร้อยละ' || indicator.unit === 'อัตราส่วน';
                  
                  return (
                    <div key={indicator.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 hover:border-blue-300 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <div className="max-w-[70%]">
                          <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                            indicator.type === 'Incidence' ? 'bg-rose-100 text-rose-700' : 
                            indicator.type === 'Tracer' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {indicator.type}
                          </span>
                          <h4 className="text-sm font-bold text-slate-700 mt-2 leading-tight">
                            {indicator.name}
                          </h4>
                        </div>
                        <div className="text-right">
                          <div className={`text-xl font-black ${getStatusColor(display.value, indicator.threshold, indicator.interpretation)}`}>
                            {display.value}{isPercentage ? '%' : ''}
                          </div>
                          {isPercentage && display.denominator && display.denominator > 0 && (
                            <div className="text-[10px] text-slate-500 font-bold bg-white/50 px-2 py-0.5 rounded mt-1 inline-block">
                              ({display.numerator}/{display.denominator})
                            </div>
                          )}
                        </div>
                      </div>
                      <IndicatorChart indicator={indicator} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="xl:col-span-1">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full max-h-[1200px]">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-widest">Metric Scorecard</h3>
                <Settings size={14} className="text-slate-400" />
              </div>
              <div className="divide-y divide-slate-100 overflow-y-auto">
                {data.indicators.map((ind) => {
                   const display = getIndicatorDisplayValue(ind);
                   const isPercentage = ind.unit === 'ร้อยละ' || ind.unit === 'อัตราส่วน';
                   
                   return (
                    <div key={ind.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                         <div className={`w-2 h-2 rounded-full ${display.value >= ind.threshold ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                         <div>
                            <p className="text-[11px] font-bold text-slate-600 truncate max-w-[150px]">{ind.name}</p>
                            {isPercentage && display.denominator && display.denominator > 0 && (
                              <p className="text-[9px] text-slate-400 font-bold">({display.numerator}/{display.denominator})</p>
                            )}
                         </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className={`text-xs font-black ${getStatusColor(display.value, ind.threshold, ind.interpretation)}`}>
                          {display.value}%
                        </div>
                        <button onClick={() => openEditModal(ind)} className="p-1 text-slate-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all">
                          <Edit2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Threshold Modal */}
      {editingIndicator && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Modify Goal</h3>
              <button onClick={() => setEditingIndicator(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <div className="p-8 space-y-6">
              <p className="text-xs font-bold text-slate-500 leading-tight bg-blue-50 p-4 rounded-xl border border-blue-100">{editingIndicator.name}</p>
              <div className="relative">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute -top-2 left-4 px-1 bg-white">Target (%)</label>
                <input 
                  type="number" 
                  value={tempThreshold}
                  onChange={(e) => setTempThreshold(Number(e.target.value))}
                  className="w-full text-3xl font-black text-blue-600 border-2 border-slate-200 focus:border-blue-500 rounded-2xl p-6 pt-8 outline-none transition-all"
                  autoFocus
                />
              </div>
              <button onClick={handleSaveThreshold} className="w-full py-4 rounded-2xl font-black text-white bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2">
                <Save size={18} /> SAVE TARGET
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay for Sidebars */}
      {(isSidebarOpen || isDiagnosticSidebarOpen) && (
        <div 
          onClick={() => { setIsSidebarOpen(false); setIsDiagnosticSidebarOpen(false); }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      <ChatInterface data={data} />
      
      <footer className="bg-white border-t border-slate-200 p-8 text-center">
        <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">© {selectedYear} HemoGuard Systems • Clinical Intelligence • v2.0</p>
      </footer>
    </div>
  );
};

export default App;
