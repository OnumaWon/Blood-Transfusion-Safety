
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  BarChart3, 
  Upload, 
  Activity, 
  AlertTriangle, 
  FileText, 
  CheckCircle2,
  BrainCircuit,
  Settings,
  Edit2,
  X,
  Save,
  Calendar,
  ChevronDown,
  LayoutGrid,
  ClipboardList,
  Sparkles,
  MessageSquare,
  Building2,
  ChevronRight,
  Info,
  Clock,
  FlaskConical,
  Stethoscope
} from 'lucide-react';
import { DashboardData, KPIIndicator, MonthlyObservation } from './types';
import { DATA_2568, DATA_2569, ENGLISH_MONTHS } from './constants';
import IndicatorChart from './components/IndicatorChart';
import ChatInterface from './components/ChatInterface';
import { analyzeDashboardData } from './services/gemini';

import * as XLSX from 'xlsx';

const App: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<2568 | 2569>(2569);
  const [selectedMonth, setSelectedMonth] = useState<string | 'All'>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDiagnosticSidebarOpen, setIsDiagnosticSidebarOpen] = useState(false);
  const [isScorecardSidebarOpen, setIsScorecardSidebarOpen] = useState(false);
  const [data68, setData68] = useState<DashboardData>(DATA_2568);
  const [data69, setData69] = useState<DashboardData>(DATA_2569);
  const [isUploading, setIsUploading] = useState(false);
  
  // Track which card has its observations expanded
  const [expandedObservations, setExpandedObservations] = useState<Record<number, boolean>>({});

  // Load persistent notes from LocalStorage on mount
  useEffect(() => {
    const savedDetailsString = localStorage.getItem('hemoguard_monthly_observations');
    if (savedDetailsString) {
      try {
        const obsMap = JSON.parse(savedDetailsString);
        // obsMap structure: { [indicatorId]: { [monthKey]: { failingDepartments, remarks } } }
        const updateWithNotes = (data: DashboardData) => ({
          ...data,
          indicators: data.indicators.map(ind => ({
            ...ind,
            observations: obsMap[ind.id] || {}
          }))
        });
        setData68(prev => updateWithNotes(prev));
        setData69(prev => updateWithNotes(prev));
      } catch (e) {
        console.error("Error loading monthly observations", e);
      }
    }
  }, []);

  const data = useMemo(() => selectedYear === 2568 ? data68 : data69, [selectedYear, data68, data69]);

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'All' | 'Incidence' | 'Tracer' | 'MR Audit'>('All');
  
  const [editingIndicator, setEditingIndicator] = useState<KPIIndicator | null>(null);
  const [editingMonth, setEditingMonth] = useState<string>('');
  const [tempDepts, setTempDepts] = useState<string>('');
  const [tempRemarks, setTempRemarks] = useState<string>('');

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
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        const updatedIndicators69 = [...data69.indicators];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        const newPatientCount: MonthlyData[] = [];
        const newBloodUnits: MonthlyData[] = [];

        jsonData.forEach((row, rowIndex) => {
          if (!row || row.length === 0) return;

          const firstCell = String(row[0]).trim();
          
          // Look for indicator IDs (1-13)
          const indicatorIdMatch = firstCell.match(/^(\d+)\.?/);
          if (indicatorIdMatch) {
            const id = parseInt(indicatorIdMatch[1]);
            const indicatorIndex = updatedIndicators69.findIndex(ind => ind.id === id);
            
            if (indicatorIndex !== -1) {
              const numeratorRow = jsonData[rowIndex + 1];
              const denominatorRow = jsonData[rowIndex + 2];

              if (numeratorRow && denominatorRow) {
                const indicatorMonthlyData: MonthlyData[] = [];
                
                // Columns F (5) to Q (16) are Jan to Dec
                for (let i = 0; i < 12; i++) {
                  const colIndex = 5 + i;
                  const numVal = numeratorRow[colIndex];
                  const denomVal = denominatorRow[colIndex];

                  if (numVal !== undefined && denomVal !== undefined && 
                      String(numVal).trim().toUpperCase() !== 'N/A' && 
                      String(denomVal).trim().toUpperCase() !== 'N/A') {
                    
                    const num = parseFloat(numVal);
                    const denom = parseFloat(denomVal);
                    const value = denom > 0 ? (num / denom) * 100 : 0;

                    indicatorMonthlyData.push({
                      month: `${months[i]} 26`,
                      value: Number(value.toFixed(2)),
                      numerator: num,
                      denominator: denom,
                      target: updatedIndicators69[indicatorIndex].threshold
                    });
                  }
                }

                if (indicatorMonthlyData.length > 0) {
                  updatedIndicators69[indicatorIndex] = {
                    ...updatedIndicators69[indicatorIndex],
                    data: indicatorMonthlyData,
                    totalAverage: Number((indicatorMonthlyData.reduce((acc, curr) => acc + curr.value, 0) / indicatorMonthlyData.length).toFixed(2))
                  };
                }
              }
            }
          }

          // Look for Patient Count and Blood Units labels
          if (firstCell.includes('จำนวนผู้ป่วยที่ได้รับการให้เลือด')) {
            for (let i = 0; i < 12; i++) {
              const val = row[5 + i];
              if (val !== undefined && String(val).trim().toUpperCase() !== 'N/A') {
                newPatientCount.push({ month: `${months[i]} 26`, value: parseFloat(val), target: 0 });
              }
            }
          }
          if (firstCell.includes('จำนวนเลือด (unit) ที่ให้ผู้ป่วยทั้งหมด')) {
            for (let i = 0; i < 12; i++) {
              const val = row[5 + i];
              if (val !== undefined && String(val).trim().toUpperCase() !== 'N/A') {
                newBloodUnits.push({ month: `${months[i]} 26`, value: parseFloat(val), target: 0 });
              }
            }
          }
        });

        setData69(prev => ({
          ...prev,
          patientCount: newPatientCount.length > 0 ? newPatientCount : prev.patientCount,
          bloodUnits: newBloodUnits.length > 0 ? newBloodUnits : prev.bloodUnits,
          indicators: updatedIndicators69
        }));

        alert("Excel data successfully imported. Dashboard updated with available months.");
      } catch (error) {
        console.error("Excel parsing error:", error);
        alert("Error parsing Excel file. Please ensure it follows the required format.");
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const getMonthKey = useCallback((month: string, year: number) => {
    return `${month} ${year - 2543}`;
  }, []);

  const openEditModal = (indicator: KPIIndicator) => {
    const defaultMonth = selectedMonth === 'All' ? 'Jan' : selectedMonth;
    const key = getMonthKey(defaultMonth, selectedYear);
    const existing = indicator.observations?.[key];
    
    setEditingIndicator(indicator);
    setEditingMonth(defaultMonth);
    setTempDepts(existing?.failingDepartments || '');
    setTempRemarks(existing?.remarks || '');
  };

  // Sync editing inputs when month changes inside the modal
  useEffect(() => {
    if (editingIndicator && editingMonth) {
      const key = getMonthKey(editingMonth, selectedYear);
      const existing = editingIndicator.observations?.[key];
      setTempDepts(existing?.failingDepartments || '');
      setTempRemarks(existing?.remarks || '');
    }
  }, [editingMonth, editingIndicator, selectedYear, getMonthKey]);

  const handleSaveDetails = () => {
    if (!editingIndicator || !editingMonth) return;
    
    const monthKey = getMonthKey(editingMonth, selectedYear);
    const newObs: MonthlyObservation = {
      failingDepartments: tempDepts,
      remarks: tempRemarks,
      lastUpdated: new Date().toLocaleString()
    };

    const updateFuncs = [setData68, setData69];
    updateFuncs.forEach(updateFunc => {
      updateFunc(prev => ({
        ...prev,
        indicators: prev.indicators.map(ind => 
          ind.id === editingIndicator.id 
            ? { 
                ...ind, 
                observations: { 
                  ...(ind.observations || {}), 
                  [monthKey]: newObs 
                } 
              } 
            : ind
        )
      }));
    });

    // Persistent storage
    const savedString = localStorage.getItem('hemoguard_monthly_observations');
    const obsMap = savedString ? JSON.parse(savedString) : {};
    if (!obsMap[editingIndicator.id]) obsMap[editingIndicator.id] = {};
    obsMap[editingIndicator.id][monthKey] = newObs;
    localStorage.setItem('hemoguard_monthly_observations', JSON.stringify(obsMap));
    
    setEditingIndicator(null);
  };

  const getStatusColor = (value: number, threshold: number, interpretation: string) => {
    const isGood = interpretation === 'Higher is better' ? value >= threshold : value <= threshold;
    return isGood ? 'text-emerald-600' : 'text-rose-600';
  };

  const extractValue = (str: string | undefined): number | null => {
    if (!str || str === 'N/A') return null;
    const match = str.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  };

  const getSummaryCellColor = (valStr: string | undefined, threshold: number, interpretation: string) => {
    const val = extractValue(valStr);
    if (val === null) return 'text-slate-500';
    return getStatusColor(val, threshold, interpretation);
  };

  const filteredIndicators = useMemo(() => {
    let result = data.indicators;
    if (selectedTypeFilter !== 'All') {
      result = result.filter(ind => ind.type === selectedTypeFilter);
    }
    return result;
  }, [data.indicators, selectedTypeFilter]);

  const getIndicatorDisplayValue = (indicator: KPIIndicator) => {
    const yearSuffix = selectedYear - 2543;
    if (selectedMonth === 'All') {
      const totalNum = indicator.data.reduce((acc, d) => acc + (d.numerator || 0), 0);
      const totalDenom = indicator.data.reduce((acc, d) => acc + (d.denominator || 0), 0);
      const val = totalDenom > 0 ? (totalNum / totalDenom) * 100 : indicator.totalAverage;
      return { value: Number(val.toFixed(2)), numerator: totalNum, denominator: totalDenom, isYTD: true };
    } else {
      const monthLabel = `${selectedMonth} ${yearSuffix}`;
      const found = indicator.data.find(d => d.month === monthLabel);
      return { value: found?.value || 0, numerator: found?.numerator, denominator: found?.denominator, isYTD: false };
    }
  };

  const getSummaryCellContent = (valueStr: string | undefined, threshold: number, interpretation: string) => {
    if (!valueStr || valueStr === 'N/A') return <span className="text-slate-400 font-medium">N/A</span>;
    
    // Extract main value and the (num/denom) part
    const match = valueStr.match(/^([\d.]+%?)\s*(\(.*\))?.*$/);
    const mainValue = match ? match[1] : valueStr;
    const subValue = match ? match[2] : null;
    
    return (
      <div className={`flex flex-col items-center gap-0.5 ${getSummaryCellColor(valueStr, threshold, interpretation)}`}>
        <span className="font-black text-sm">{mainValue}</span>
        {subValue && <span className="text-[10px] font-bold opacity-70 leading-none">{subValue}</span>}
      </div>
    );
  };

  const stats = useMemo(() => {
    const yearSuffix = selectedYear - 2543;
    if (selectedMonth === 'All') {
      const totalPatients = data.patientCount.reduce((acc, d) => acc + d.value, 0);
      const totalUnits = data.bloodUnits.reduce((acc, d) => acc + d.value, 0);
      const avgCompliance = (data.indicators.reduce((acc, ind) => acc + ind.totalAverage, 0) / data.indicators.length).toFixed(1);
      return { patientLabel: `YTD Total`, patients: totalPatients, unitsLabel: `YTD Total`, units: totalUnits, compliance: avgCompliance };
    } else {
      const monthLabel = `${selectedMonth} ${yearSuffix}`;
      const patientMonth = data.patientCount.find(d => d.month === monthLabel);
      const unitMonth = data.bloodUnits.find(d => d.month === monthLabel);
      const monthIndicators = data.indicators.map(ind => ind.data.find(d => d.month === monthLabel)?.value || 0);
      const monthCompliance = (monthIndicators.reduce((acc, val) => acc + val, 0) / monthIndicators.length).toFixed(1);
      return { patientLabel: monthLabel, patients: patientMonth?.value || 0, unitsLabel: monthLabel, units: unitMonth?.value || 0, compliance: monthCompliance };
    }
  }, [data, selectedMonth, selectedYear]);

  const toggleObservations = (id: number) => {
    setExpandedObservations(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
            <LayoutGrid size={24} />
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white"><Activity size={24} /></div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">Blood Transfusion Safety Analytic</h1>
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
                className="appearance-none bg-slate-100 border border-slate-200 rounded-xl px-4 py-1.5 pr-10 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="All">All Months (YTD)</option>
                {ENGLISH_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
          </div>
          <button onClick={() => setIsScorecardSidebarOpen(true)} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all shadow-sm">
            <ClipboardList size={18} className="text-blue-600" />
            <span className="text-sm font-semibold">Scorecard</span>
          </button>
          <button onClick={() => setIsDiagnosticSidebarOpen(true)} className="flex items-center gap-2 bg-gradient-to-r from-slate-900 to-slate-800 text-white px-5 py-2.5 rounded-xl hover:from-slate-800 hover:to-slate-700 transition-all shadow-lg hover:shadow-xl border border-white/10 group">
            <Sparkles size={18} className="text-amber-400 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-bold tracking-tight">AI Diagnostic</span>
          </button>
          <label className={`flex items-center gap-2 ${isUploading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'} text-white px-4 py-2 rounded-lg transition-all shadow-md`}>
            {isUploading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            ) : (
              <Upload size={18} />
            )}
            <span className="text-sm font-semibold">{isUploading ? 'Processing...' : 'Upload'}</span>
            {!isUploading && <input type="file" className="hidden" accept=".xlsx,.csv" onChange={handleFileUpload} />}
          </label>
        </div>
      </header>

      {/* YTD Summary Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out bg-white shadow-2xl w-full lg:w-[85vw] overflow-hidden flex flex-col`}>
        <div className="bg-[#002060] p-6 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <ClipboardList size={28} />
            <h2 className="text-2xl font-bold tracking-tight">Blood Transfusion Performance & Compliance Summary</h2>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-auto p-8 bg-slate-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden min-w-[1000px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#002060] text-white">
                  <th className="p-6 border-b border-white/10 font-black text-[10px] uppercase tracking-[0.2em] w-[35%]">Safety Indicator</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em] w-[12%]">Source</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em]">Target</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em]">2565</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em]">2566</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em]">2567</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em]">2568</th>
                  <th className="p-6 border-b border-white/10 text-center font-black text-[10px] uppercase tracking-[0.2em] bg-blue-800/50">2569 (YTD)</th>
                </tr>
              </thead>
              <tbody>
                {data68.indicators.map((ind, idx) => {
                  const ind69 = data69.indicators.find(i => i.id === ind.id);
                  const ytd69Value = ind69?.totalAverage ?? null;
                  const ytd69Str = ind69 ? `${ind69.totalAverage}${ind69.unit === 'ร้อยละ' || ind69.unit === 'อัตราส่วน' ? '%' : ''}` : 'N/A';
                  const isPercentage = ind.unit === 'ร้อยละ' || ind.unit === 'อัตราส่วน';
                  
                  return (
                    <tr key={ind.id} className={idx % 2 === 0 ? 'bg-[#dae3f3]/40' : 'bg-white hover:bg-slate-50 transition-colors'}>
                      <td className="p-5 border border-slate-200 text-sm font-bold text-slate-700 leading-snug">
                        <div className="flex items-center gap-2">
                          {ind.source.includes('Lab') && <FlaskConical size={16} className="text-blue-500 shrink-0" />}
                          {ind.source.includes('Nurse') && <Stethoscope size={16} className="text-emerald-500 shrink-0" />}
                          <span>{ind.name}</span>
                        </div>
                      </td>
                      <td className="p-5 border border-slate-200 text-center">
                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md tracking-wider ${
                          ind.type === 'Incidence' ? 'bg-rose-50 text-rose-600 border border-rose-200' : 
                          ind.type === 'Tracer' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 
                          'bg-emerald-50 text-emerald-600 border border-emerald-200'
                        }`}>
                          {ind.source}
                        </span>
                      </td>
                      <td className="p-5 border border-slate-200 text-sm text-center font-black text-slate-500 bg-slate-50/30">
                        {ind.threshold}{isPercentage ? '%' : ''}
                      </td>
                      <td className="p-5 border border-slate-200 text-center">
                        {getSummaryCellContent(ind.historical?.[2565]?.value, ind.threshold, ind.interpretation)}
                      </td>
                      <td className="p-5 border border-slate-200 text-center">
                        {getSummaryCellContent(ind.historical?.[2566]?.value, ind.threshold, ind.interpretation)}
                      </td>
                      <td className="p-5 border border-slate-200 text-center">
                        {getSummaryCellContent(ind.historical?.[2567]?.value, ind.threshold, ind.interpretation)}
                      </td>
                      <td className="p-5 border border-slate-200 text-center">
                        {getSummaryCellContent(ind.historical?.[2568]?.value, ind.threshold, ind.interpretation)}
                      </td>
                      <td className="p-5 border border-slate-200 text-center bg-blue-50/10">
                        {ind69 && (
                          <div className={`flex flex-col items-center gap-0.5 ${ytd69Value !== null ? getStatusColor(ytd69Value, ind.threshold, ind.interpretation) : 'text-slate-400'}`}>
                            <span className="font-black text-sm">{ytd69Str}</span>
                            {ind69.data.length > 0 && (
                              <span className="text-[10px] font-bold opacity-70 leading-none">
                                ({ind69.data.reduce((acc, d) => acc + (d.numerator || 0), 0)}/{ind69.data.reduce((acc, d) => acc + (d.denominator || 0), 0)}{ind.type === 'Incidence' ? ' ราย' : ''})
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Metric Scorecard Sidebar */}
      <div className={`fixed inset-y-0 right-0 z-50 transform ${isScorecardSidebarOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out bg-white shadow-2xl w-full sm:w-80 overflow-hidden flex flex-col border-l border-slate-200`}>
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600">
              <ClipboardList size={18} />
            </div>
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-widest">Metric Scorecard</h3>
          </div>
          <button onClick={() => setIsScorecardSidebarOpen(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {data.indicators.map((ind) => {
            const display = getIndicatorDisplayValue(ind);
            return (
              <div key={ind.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${display.value >= ind.threshold ? 'bg-emerald-500 shadow-lg shadow-emerald-200' : 'bg-rose-500 shadow-lg shadow-rose-200'}`}></div>
                  <p className="text-[11px] font-black text-slate-700 leading-tight flex items-center gap-1.5">
                    {ind.source.includes('Lab') && <FlaskConical size={12} className="text-blue-500 shrink-0" />}
                    {ind.source.includes('Nurse') && <Stethoscope size={12} className="text-emerald-500 shrink-0" />}
                    {ind.name}
                  </p>
                </div>
                <div className={`text-xs font-black shrink-0 ml-4 ${getStatusColor(display.value, ind.threshold, ind.interpretation)}`}>
                  {display.value}%
                </div>
              </div>
            );
          })}
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <p className="text-[10px] text-slate-400 font-bold text-center uppercase tracking-widest">
            Last Updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      <main className="flex-1 p-8 max-w-[1600px] mx-auto w-full space-y-8">
        {/* Top Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-5 relative overflow-hidden group">
            <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity">
              <Stethoscope size={24} className="text-blue-600" />
            </div>
            <div className="bg-blue-50 p-4 rounded-2xl text-blue-600">
              <BarChart3 size={28} />
            </div>
            <div>
              <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.15em]">Patients</h3>
              <div className="flex items-baseline gap-1">
                <p className="text-3xl font-black text-slate-800">{stats.patients}</p>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{stats.patientLabel}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-5 relative overflow-hidden group">
            <div className="absolute top-4 right-4 flex -space-x-2 opacity-20 group-hover:opacity-40 transition-opacity">
              <FlaskConical size={24} className="text-rose-600" />
              <Stethoscope size={24} className="text-rose-600" />
            </div>
            <div className="bg-rose-50 p-4 rounded-2xl text-rose-600">
              <AlertTriangle size={28} />
            </div>
            <div>
              <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.15em]">Incidences</h3>
              <p className="text-3xl font-black text-slate-800">0</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-5 relative overflow-hidden group">
            <div className="absolute top-4 right-4 flex -space-x-2 opacity-20 group-hover:opacity-40 transition-opacity">
              <Stethoscope size={24} className="text-emerald-600" />
              <FlaskConical size={24} className="text-emerald-600" />
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-600">
              <CheckCircle2 size={28} />
            </div>
            <div>
              <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.15em]">Avg Compliance</h3>
              <p className="text-3xl font-black text-slate-800">{stats.compliance}%</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-5 relative overflow-hidden group">
            <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity">
              <FlaskConical size={24} className="text-purple-600" />
            </div>
            <div className="bg-purple-50 p-4 rounded-2xl text-purple-600">
              <FileText size={28} />
            </div>
            <div>
              <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.15em]">Blood Units</h3>
              <div className="flex items-baseline gap-1">
                <p className="text-3xl font-black text-slate-800">{stats.units}</p>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{stats.unitsLabel}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <div className="space-y-8">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between bg-slate-50/50">
                <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-[1.25rem] border border-slate-200/60">
                  {(['All', 'Incidence', 'Tracer', 'MR Audit'] as const).map((filter) => (
                    <button 
                      key={filter} 
                      onClick={() => setSelectedTypeFilter(filter)} 
                      className={`px-6 py-2 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${selectedTypeFilter === filter ? 'bg-white text-blue-600 shadow-md shadow-blue-100' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] self-center bg-slate-100 px-4 py-2 rounded-xl border border-slate-200/60">
                  PERIOD: {selectedMonth === 'All' ? `YEARLY ${selectedYear - 2543}` : `${selectedMonth} ${selectedYear - 2543}`}
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {filteredIndicators.map(indicator => {
                  const display = getIndicatorDisplayValue(indicator);
                  const isPercentage = indicator.unit === 'ร้อยละ' || indicator.unit === 'อัตราส่วน';
                  const missedTarget = indicator.interpretation === 'Higher is better' ? display.value < indicator.threshold : display.value > indicator.threshold;
                  
                  // Monthly Observation context
                  const currentMonthKey = selectedMonth === 'All' ? 'Jan' : selectedMonth;
                  const obsKey = getMonthKey(currentMonthKey, selectedYear);
                  const currentObs = indicator.observations?.[obsKey];
                  const hasCurrentObs = !!(currentObs?.failingDepartments || currentObs?.remarks);
                  
                  return (
                    <div key={indicator.id} className="p-8 bg-white rounded-[2.5rem] border border-slate-200 hover:border-blue-300 transition-all flex flex-col group relative shadow-sm hover:shadow-xl hover:-translate-y-1 duration-300">
                        <div className="flex justify-between items-start mb-6">
                        <div className="max-w-[70%]">
                          <div className="flex items-center gap-3 mb-2">
                            {/* Staff Role Icons - Integrated */}
                            <div className="flex -space-x-1.5 opacity-80 group-hover:opacity-100 transition-all duration-300">
                              {(indicator.source.includes('Lab') || indicator.type === 'Incidence') && (
                                <div className="w-7 h-7 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm" title="Lab Staff">
                                  <FlaskConical size={12} />
                                </div>
                              )}
                              {(indicator.source.includes('Nurse') || indicator.type === 'Incidence' || indicator.source.includes('MR Audit')) && (
                                <div className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm" title="Nursing Staff">
                                  <Stethoscope size={12} />
                                </div>
                              )}
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border ${
                              indicator.type === 'Incidence' ? 'bg-rose-50 text-rose-600 border-rose-200' : 
                              indicator.type === 'Tracer' ? 'bg-blue-50 text-blue-600 border-blue-200' : 
                              'bg-emerald-50 text-emerald-600 border-emerald-200'
                            }`}>
                              {indicator.source}
                            </span>
                          </div>
                          <h4 className="text-base font-black text-slate-800 mt-2 leading-tight tracking-tight">
                            {indicator.name}
                          </h4>
                        </div>
                        <div className="text-right">
                          <div className={`text-3xl font-black tracking-tighter ${getStatusColor(display.value, indicator.threshold, indicator.interpretation)}`}>
                            {display.value}{isPercentage ? '%' : ''}
                          </div>
                          {isPercentage && display.denominator && display.denominator > 0 && (
                            <div className="text-[11px] text-slate-400 font-bold bg-slate-50 px-2.5 py-1 rounded-lg mt-2 inline-block border border-slate-100">
                              {display.numerator} / {display.denominator}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="bg-slate-50/50 rounded-3xl p-4 mb-6 border border-slate-100/50">
                        <IndicatorChart indicator={indicator} />
                      </div>

                      {/* Observations Header - Click to open */}
                      <div className="mt-auto pt-6 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <button 
                            onClick={() => toggleObservations(indicator.id)}
                            className="flex items-center gap-3 group/obs"
                          >
                            <div className={`p-2.5 rounded-2xl transition-all duration-300 ${hasCurrentObs ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-100 text-slate-400 group-hover/obs:bg-slate-200 group-hover/obs:text-slate-600'}`}>
                              <MessageSquare size={16} />
                            </div>
                            <div className="text-left">
                              <span className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400 block leading-none mb-1">Monthly Notes</span>
                              <span className="text-sm font-bold text-slate-700 flex items-center gap-1">
                                {selectedMonth === 'All' ? 'YTD Summary' : obsKey} 
                                <ChevronRight size={16} className={`transition-transform duration-300 ${expandedObservations[indicator.id] ? 'rotate-90' : ''}`} />
                              </span>
                            </div>
                          </button>
                          
                          <button 
                            onClick={() => openEditModal(indicator)}
                            className="bg-white border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm hover:shadow-md"
                          >
                            <Edit2 size={14} />
                            Update
                          </button>
                        </div>

                        {/* Expandable observation content */}
                        {expandedObservations[indicator.id] && (
                          <div className="mt-3 animate-in slide-in-from-top-2 duration-200">
                            {hasCurrentObs ? (
                              <div className={`p-5 rounded-2xl border ${missedTarget ? 'bg-rose-50/50 border-rose-100' : 'bg-blue-50/50 border-blue-100'} shadow-sm`}>
                                {currentObs?.failingDepartments && (
                                  <div className="mb-4">
                                    <div className="flex items-center gap-2 text-rose-600 mb-2">
                                      <Building2 size={14} />
                                      <span className="text-[10px] font-black uppercase tracking-[0.15em]">Non-Achieving Units</span>
                                    </div>
                                    <p className="text-xs font-black text-slate-700 ml-6 leading-snug">{currentObs.failingDepartments}</p>
                                  </div>
                                )}
                                {currentObs?.remarks && (
                                  <div className={currentObs.failingDepartments ? 'border-t border-slate-200/40 pt-4' : ''}>
                                    <div className="flex items-center gap-2 text-blue-600 mb-2">
                                      <Info size={14} />
                                      <span className="text-[10px] font-black uppercase tracking-[0.15em]">Clinical Context</span>
                                    </div>
                                    <p className="text-xs text-slate-600 italic leading-relaxed ml-6 font-medium">"{currentObs.remarks}"</p>
                                  </div>
                                )}
                                <div className="mt-4 flex items-center gap-1.5 text-[9px] text-slate-400 font-black justify-end uppercase tracking-widest">
                                  <Clock size={12} /> {currentObs?.lastUpdated}
                                </div>
                              </div>
                            ) : (
                              <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
                                <p className="text-xs font-black text-slate-400 italic uppercase tracking-widest">No observations recorded</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Observation Edit Modal */}
      {editingIndicator && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-white/20">
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800">Monthly Observation Entry</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Clinical Context Record</p>
              </div>
              <button onClick={() => setEditingIndicator(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex gap-4 items-center">
                <div className="flex-1">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Target Month</label>
                   <select 
                      value={editingMonth}
                      onChange={(e) => setEditingMonth(e.target.value)}
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      {ENGLISH_MONTHS.map(m => <option key={m} value={m}>{m} {selectedYear - 2543}</option>)}
                    </select>
                </div>
                <div className="flex-1">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Target Year</label>
                   <div className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-500">
                     {selectedYear} (BE)
                   </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-[11px] font-bold text-blue-700 leading-snug">
                Indicator: {editingIndicator.name}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1 flex items-center gap-1">
                    <Building2 size={12} /> Non-Achieving Departments
                  </label>
                  <input 
                    type="text" 
                    placeholder="List units that missed performance targets..."
                    value={tempDepts}
                    onChange={(e) => setTempDepts(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-xl p-3 outline-none focus:border-blue-500 transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1 flex items-center gap-1">
                    <MessageSquare size={12} /> Observation Notes / Root Cause
                  </label>
                  <textarea 
                    rows={4}
                    placeholder="Describe specific observations or clinical contexts for this month..."
                    value={tempRemarks}
                    onChange={(e) => setTempRemarks(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-xl p-3 outline-none focus:border-blue-500 transition-all resize-none italic"
                  />
                </div>
              </div>

              <button onClick={handleSaveDetails} className="w-full py-4 rounded-2xl font-black text-white bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-2">
                <Save size={18} /> SAVE FOR {editingMonth.toUpperCase()} {selectedYear - 2543}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay */}
      {(isSidebarOpen || isDiagnosticSidebarOpen || isScorecardSidebarOpen) && (
        <div onClick={() => { setIsSidebarOpen(false); setIsDiagnosticSidebarOpen(false); setIsScorecardSidebarOpen(false); }} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 transition-opacity" />
      )}

      <ChatInterface data={data} />
    </div>
  );
};

export default App;
