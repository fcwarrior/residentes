import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  UserPlus, 
  Trash2, 
  RefreshCw, 
  Download, 
  Upload, 
  RotateCcw, 
  Calendar, 
  Users, 
  BookOpen, 
  AlertCircle, 
  CheckCircle2,
  FileText,
  Edit3,
  Save,
  X,
  Plus,
  Award,
  TrendingUp,
  Printer
} from 'lucide-react';
import { Resident, Block, Evaluation, ActivityRecord, SectorMeta } from './types';

// --- Constants & Metadata ---
const STORAGE_KEY = "sgtf_planeador_residencia_v2";

const SECTORS = {
  AQUISICAO: { label: "Aquisição / Aprovisionamento", short: "Aquisição", min: 9, max: 12, mandatory: true, color: "bg-amber-100 text-amber-800 border-amber-200", theory: "Integra legislação e processos de aquisição hospitalar, gestão de stocks, armazenamento, receção, circuito do medicamento e articulação com compras públicas, com enfoque na realidade logística do SGTF.", objectives: ["Conhecer a legislação e os processos de aquisição.", "Gerir stocks, ruturas, validades e alternativas terapêuticas.", "Conhecer regras de armazém e armazenamento hospitalar.", "Compreender o circuito do medicamento experimental e a supervisão da equipa."] },
  DISTRIBUICAO: { label: "Distribuição de medicamentos", short: "Distribuição", min: 4, max: 6, mandatory: true, color: "bg-blue-100 text-blue-800 border-blue-200", theory: "Abrange o circuito da distribuição a doentes internados, segurança do circuito, processos alternativos de dispensa, automatização e articulação com equipas clínicas.", objectives: ["Conhecer processos de distribuição e sua supervisão.", "Aplicar revisão terapêutica e reconciliação da medicação.", "Conhecer automação e sistemas eletrónicos do circuito do medicamento."] },
  AMBULATORIO: { label: "Ambulatório", short: "Ambulatório", min: 4, max: 6, mandatory: true, color: "bg-sky-100 text-sky-800 border-sky-200", theory: "Incide sobre dispensa em ambulatório, hospitalização domiciliária e dispensa em proximidade, incluindo comunicação com o doente e enquadramento legal específico.", objectives: ["Executar dispensa em ambulatório e em proximidade.", "Interagir eficazmente com doentes e equipas de saúde.", "Conhecer o enquadramento legal aplicável ao ambulatório."] },
  HPV_CDP: { label: "Cuidados Primários / CDP / HPV", short: "CDP/HPV", min: 6, max: 9, mandatory: true, color: "bg-emerald-100 text-emerald-800 border-emerald-200", theory: "Na realidade do SGTF/ULSSM corresponde à integração com cuidados de saúde primários, programas de saúde pública, vacinação, articulação com unidades externas e proximidade.", objectives: ["Conhecer a integração dos SF na rede de cuidados de saúde primários do SNS.", "Colaborar com programas de saúde pública.", "Apoiar tecnicamente unidades da rede e compreender contratualização."] },
  FARMACOTECNIA: { label: "Farmacotecnia", short: "Farmacotecnia", min: 12, max: 12, mandatory: true, color: "bg-pink-100 text-pink-800 border-pink-200", theory: "Inclui preparação estéril e não estéril, nutrição parentérica, controlo de processos, segurança ocupacional, rastreabilidade e qualidade.", objectives: ["Conhecer técnicas de preparação de estéreis e não estéreis.", "Conhecer riscos de manipulação e requisitos de segurança.", "Aplicar GMP hospitalar e supervisionar a equipa."] },
  GESTAO: { label: "Gestão do Medicamento / CFT", short: "Gestão/CFT", min: 6, max: 9, mandatory: true, color: "bg-violet-100 text-violet-800 border-violet-200", theory: "Abrange processos de decisão terapêutica, comissão de farmácia e terapêutica, regulamentação, sistemas de informação, financiamento e apoio técnico-científico à decisão.", objectives: ["Conhecer processos de decisão e funcionamento das comissões hospitalares.", "Utilizar sistemas de informação em farmácia hospitalar.", "Interpretar ensaios clínicos e produzir informação para gestão clínica."] },
  INFO: { label: "Informação e Segurança", short: "Info", min: 0, max: 6, mandatory: false, color: "bg-cyan-100 text-cyan-800 border-cyan-200", theory: "Reforça pesquisa, resposta técnica, segurança do medicamento, farmacovigilância e apoio à decisão clínica no SGTF.", objectives: ["Aprofundar resposta técnico-científica e segurança do medicamento."] },
  TDM: { label: "Farmacocinética / TDM", short: "TDM", min: 0, max: 6, mandatory: false, color: "bg-yellow-100 text-yellow-800 border-yellow-200", theory: "Reforça competências em farmacocinética clínica, monitorização terapêutica e individualização da terapêutica.", objectives: ["Aplicar princípios de farmacocinética clínica e TDM."] },
  EC_CQ: { label: "Ensaios Clínicos / CQ", short: "EC_CQ", min: 0, max: 6, mandatory: false, color: "bg-gray-100 text-gray-800 border-gray-200", theory: "Suporta competências em ensaios clínicos, qualidade, investigação e interface regulamentar.", objectives: ["Conhecer ensaios clínicos, qualidade e procedimentos associados."] },
  INFARMED: { label: "INFARMED / Epidemiologia", short: "INFARMED", min: 0, max: 6, mandatory: false, color: "bg-red-100 text-red-800 border-red-200", theory: "Funciona como bloco opcional de efetividade, avaliação económica, epidemiologia e enquadramento regulatório.", objectives: ["Conhecer princípios de investigação clínica, efetividade e avaliação económica."] },
  INFO_TDM: { label: "Informação / TDM", short: "Info+TDM", min: 0, max: 6, mandatory: false, color: "bg-orange-100 text-orange-800 border-orange-200", theory: "Bloco combinado para acomodar o padrão histórico do SGTF em rotações curtas de informação e TDM.", objectives: ["Consolidar competências de informação e farmacocinética clínica."] }
};

const GENERATION_SEQUENCE = [
  { sector: "AQUISICAO", months: 9 },
  { sector: "DISTRIBUICAO", months: 6 },
  { sector: "AMBULATORIO", months: 6 },
  { sector: "HPV_CDP", months: 6 },
  { sector: "FARMACOTECNIA", months: 12 },
  { sector: "GESTAO", months: 6 },
  { sector: "INFO", months: 1 },
  { sector: "TDM", months: 2 },
];

const SEED_DATA = [
  { id: "R1_IR", name: "Inês Rosário", start: "2023-01", generated: false, blocks: [{ sector: "DISTRIBUICAO", start: "2023-01", months: 6 }, { sector: "AMBULATORIO", start: "2023-07", months: 6 }, { sector: "INFARMED", start: "2024-01", months: 3 }, { sector: "AQUISICAO", start: "2024-04", months: 9 }, { sector: "GESTAO", start: "2025-01", months: 2 }, { sector: "EC_CQ", start: "2025-03", months: 1 }, { sector: "INFO", start: "2025-04", months: 1 }, { sector: "TDM", start: "2025-05", months: 2 }, { sector: "HPV_CDP", start: "2025-07", months: 6 }, { sector: "FARMACOTECNIA", start: "2026-01", months: 12 }] },
  { id: "R2_CB", name: "R2_CB", start: "2023-01", generated: false, blocks: [{ sector: "FARMACOTECNIA", start: "2023-01", months: 12 }, { sector: "EC_CQ", start: "2024-01", months: 3 }, { sector: "INFO_TDM", start: "2024-04", months: 3 }, { sector: "HPV_CDP", start: "2024-07", months: 6 }, { sector: "AQUISICAO", start: "2025-01", months: 9 }, { sector: "GESTAO", start: "2025-10", months: 3 }, { sector: "DISTRIBUICAO", start: "2026-01", months: 6 }, { sector: "AMBULATORIO", start: "2026-07", months: 6 }] },
  { id: "R3_MC", name: "R3_MC", start: "2023-01", generated: false, blocks: [{ sector: "AQUISICAO", start: "2023-01", months: 15 }, { sector: "EC_CQ", start: "2024-04", months: 3 }, { sector: "HPV_CDP", start: "2024-07", months: 5 }, { sector: "GESTAO", start: "2024-12", months: 1 }, { sector: "TDM", start: "2025-01", months: 2 }, { sector: "INFO", start: "2025-03", months: 1 }, { sector: "DISTRIBUICAO", start: "2025-04", months: 6 }, { sector: "AMBULATORIO", start: "2025-10", months: 3 }, { sector: "FARMACOTECNIA", start: "2026-01", months: 12 }] },
  { id: "R4_ACS", name: "Ana Catarina Santos", start: "2024-01", generated: false, blocks: [{ sector: "AQUISICAO", start: "2024-01", months: 9 }, { sector: "AMBULATORIO", start: "2024-10", months: 6 }, { sector: "GESTAO", start: "2025-04", months: 3 }, { sector: "FARMACOTECNIA", start: "2025-07", months: 12 }, { sector: "DISTRIBUICAO", start: "2026-07", months: 6 }, { sector: "HPV_CDP", start: "2027-01", months: 6 }, { sector: "TDM", start: "2027-07", months: 3 }, { sector: "INFO", start: "2027-10", months: 2 }, { sector: "EC_CQ", start: "2027-12", months: 1 }] },
  { id: "R5_FF", name: "Filipa Ferreira", start: "2024-01", generated: false, blocks: [{ sector: "AMBULATORIO", start: "2024-01", months: 6 }, { sector: "DISTRIBUICAO", start: "2024-07", months: 6 }, { sector: "FARMACOTECNIA", start: "2025-01", months: 12 }, { sector: "INFO", start: "2026-01", months: 2 }, { sector: "EC_CQ", start: "2026-03", months: 1 }, { sector: "GESTAO", start: "2026-04", months: 3 }, { sector: "HPV_CDP", start: "2026-07", months: 6 }, { sector: "AQUISICAO", start: "2027-01", months: 9 }, { sector: "TDM", start: "2027-10", months: 3 }] },
  { id: "R6_DG", name: "Diana Ginja", start: "2024-01", generated: false, blocks: [{ sector: "FARMACOTECNIA", start: "2024-01", months: 12 }, { sector: "AMBULATORIO", start: "2025-01", months: 6 }, { sector: "DISTRIBUICAO", start: "2025-07", months: 6 }, { sector: "TDM", start: "2026-01", months: 3 }, { sector: "INFO", start: "2026-04", months: 2 }, { sector: "EC_CQ", start: "2026-06", months: 1 }, { sector: "GESTAO", start: "2026-07", months: 3 }, { sector: "AQUISICAO", start: "2026-10", months: 9 }, { sector: "HPV_CDP", start: "2027-07", months: 6 }] },
  { id: "R7_MP", name: "Marcio Pinho", start: "2024-01", generated: false, blocks: [{ sector: "AMBULATORIO", start: "2024-01", months: 6 }, { sector: "DISTRIBUICAO", start: "2024-07", months: 6 }, { sector: "FARMACOTECNIA", start: "2025-01", months: 12 }, { sector: "INFARMED", start: "2026-01", months: 6 }, { sector: "GESTAO", start: "2026-07", months: 3 }, { sector: "EC_CQ", start: "2026-10", months: 1 }, { sector: "TDM", start: "2026-11", months: 2 }, { sector: "INFO", start: "2027-01", months: 1 }, { sector: "AQUISICAO", start: "2027-02", months: 6 }, { sector: "HPV_CDP", start: "2027-08", months: 6 }] },
  { id: "R8_NL", name: "Nicole Lavrador", start: "2024-01", generated: false, blocks: [{ sector: "AMBULATORIO", start: "2024-01", months: 6 }, { sector: "EC_CQ", start: "2024-07", months: 1 }, { sector: "GESTAO", start: "2024-08", months: 1 }, { sector: "INFO", start: "2024-09", months: 1 }, { sector: "TDM", start: "2024-10", months: 3 }, { sector: "HPV_CDP", start: "2025-01", months: 6 }, { sector: "GESTAO", start: "2025-07", months: 3 }, { sector: "AQUISICAO", start: "2025-10", months: 3 }, { sector: "INFARMED", start: "2026-01", months: 6 }, { sector: "AQUISICAO", start: "2026-07", months: 3 }, { sector: "DISTRIBUICAO", start: "2026-10", months: 6 }, { sector: "FARMACOTECNIA", start: "2027-04", months: 12 }] },
  { id: "R9_ARM", name: "Ana Rita Monteiro", start: "2025-01", generated: false, blocks: [{ sector: "AQUISICAO", start: "2025-01", months: 9 }, { sector: "TDM", start: "2025-10", months: 3 }, { sector: "DISTRIBUICAO", start: "2026-01", months: 6 }, { sector: "INFO", start: "2026-07", months: 2 }, { sector: "EC_CQ", start: "2026-09", months: 1 }, { sector: "GESTAO", start: "2026-10", months: 3 }, { sector: "FARMACOTECNIA", start: "2027-01", months: 12 }, { sector: "HPV_CDP", start: "2028-01", months: 6 }, { sector: "AMBULATORIO", start: "2028-07", months: 6 }] }
];

// --- Utilities ---
const generateId = () => Math.random().toString(36).substr(2, 9);

const ymToDate = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1);
};

const dateToYm = (d: Date) => {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const addMonths = (ym: string, n: number) => {
  const d = ymToDate(ym);
  d.setMonth(d.getMonth() + n);
  return dateToYm(d);
};

const diffMonths = (a: string, b: string) => {
  const da = ymToDate(a), db = ymToDate(b);
  return (db.getFullYear() - da.getFullYear()) * 12 + (db.getMonth() - da.getMonth());
};

const monthRange = (start: string, months: number) => {
  return Array.from({ length: months }, (_, i) => addMonths(start, i));
};

const formatMonth = (ym: string) => {
  const d = ymToDate(ym);
  return d.toLocaleDateString("pt-PT", { month: "short", year: "numeric" }).replace(/^./, x => x.toUpperCase());
};

const blockEnd = (block: any) => addMonths(block.start, block.months - 1);

const expandResident = (resident: any) => {
  const map: Record<string, string> = {};
  (resident.blocks || []).forEach((block: any) => {
    monthRange(block.start, block.months).forEach(m => map[m] = block.sector);
  });
  return map;
};

const residentEnd = (resident: any) => {
  const all = (resident.blocks || []).flatMap((b: any) => monthRange(b.start, b.months));
  if (!all.length) return addMonths(resident.start, 47);
  all.sort();
  return all[all.length - 1];
};

const getOccupancy = (residents: any[], excludeId: string | null = null) => {
  const occ: Record<string, Record<string, string[]>> = {};
  residents.forEach(r => {
    if (r.id === excludeId) return;
    (r.blocks || []).forEach((block: any) => {
      monthRange(block.start, block.months).forEach(m => {
        occ[m] = occ[m] || {};
        occ[m][block.sector] = occ[m][block.sector] || [];
        occ[m][block.sector].push(r.name);
      });
    });
  });
  return occ;
};

const canPlaceBlock = (residents: any[], residentId: string, sector: string, start: string, months: number) => {
  const occ = getOccupancy(residents, residentId);
  return monthRange(start, months).every(m => !(occ[m] && occ[m][sector] && occ[m][sector].length));
};

const findEarliestWindow = (residents: any[], residentId: string, startSearch: string, sector: string, months: number, latestAllowed: string) => {
  let current = startSearch;
  const hardStop = latestAllowed || addMonths(startSearch, 60);
  while (diffMonths(current, hardStop) > 0) {
    if (canPlaceBlock(residents, residentId, sector, current, months)) return current;
    current = addMonths(current, 1);
  }
  return startSearch; // Fallback if no window found
};

const mergeBlocks = (blocks: any[]) => {
  const expanded: Record<string, string> = {};
  blocks.forEach(b => monthRange(b.start, b.months).forEach(m => expanded[m] = b.sector));
  const months = Object.keys(expanded).sort();
  const merged = [];
  let currentSector = null, currentStart = null, prev = null;
  
  for (const m of months) {
    if (currentSector === null) {
      currentSector = expanded[m]; currentStart = m; prev = m; continue;
    }
    if (expanded[m] !== currentSector || diffMonths(prev!, m) !== 1) {
      merged.push({ sector: currentSector, start: currentStart, months: diffMonths(currentStart!, prev!) + 1 });
      currentSector = expanded[m]; currentStart = m;
    }
    prev = m;
  }
  if (currentSector !== null) {
    merged.push({ sector: currentSector, start: currentStart, months: diffMonths(currentStart!, prev!) + 1 });
  }
  return merged;
};

const generatePlanFor = (residents: any[], startYm: string, name: string, residentId: string) => {
  let cursor = startYm;
  const blocks = [];
  
  for (const spec of GENERATION_SEQUENCE) {
    const placed = findEarliestWindow(residents, residentId, cursor, spec.sector, spec.months, addMonths(startYm, 72));
    blocks.push({ id: generateId(), sector: spec.sector, start: placed, months: spec.months });
    cursor = addMonths(placed, spec.months);
  }
  
  while (diffMonths(startYm, cursor) < 48) {
    const extraSpecs = [
      { sector: "INFO", months: 1 },
      { sector: "EC_CQ", months: 1 },
      { sector: "TDM", months: 1 },
      { sector: "GESTAO", months: 1 }
    ];
    let inserted = false;
    for (const spec of extraSpecs) {
      const placed = findEarliestWindow(residents, residentId, cursor, spec.sector, spec.months, addMonths(startYm, 72));
      if (placed === cursor) {
        blocks.push({ id: generateId(), sector: spec.sector, start: placed, months: spec.months });
        cursor = addMonths(placed, spec.months);
        inserted = true;
        break;
      }
    }
    if (!inserted) {
      blocks.push({ id: generateId(), sector: "INFO", start: cursor, months: 1 });
      cursor = addMonths(cursor, 1);
    }
  }
  return mergeBlocks(blocks).map(b => ({ ...b, id: generateId() }));
};

const summarizeMandatory = (resident: any) => {
  const totals: Record<string, number> = { AQUISICAO: 0, DISTRIBUICAO: 0, AMBULATORIO: 0, HPV_CDP: 0, FARMACOTECNIA: 0, GESTAO: 0 };
  (resident.blocks || []).forEach((b: any) => {
    if (totals[b.sector] !== undefined) totals[b.sector] += b.months;
  });
  return totals;
};

// --- Components ---

export default function App() {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'individual' | 'collective' | 'sector-calendar' | 'objectives'>('individual');
  const [activeSubTab, setActiveSubTab] = useState<'plan' | 'evaluation'>('plan');
  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [editingBlocks, setEditingBlocks] = useState<Block[]>([]);
  const [newName, setNewName] = useState('');
  const [newStart, setNewStart] = useState('2026-01');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load initial state
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setResidents(parsed.residents || SEED_DATA);
        setSelectedId(parsed.selectedId || (parsed.residents?.[0]?.id || SEED_DATA[0].id));
      } catch (e) {
        setResidents(SEED_DATA);
        setSelectedId(SEED_DATA[0].id);
      }
    } else {
      setResidents(SEED_DATA);
      setSelectedId(SEED_DATA[0].id);
    }
  }, []);

  // Save state
  useEffect(() => {
    if (residents.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ residents, selectedId }));
    }
  }, [residents, selectedId]);

  const handleAddResident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !/^\d{4}-\d{2}$/.test(newStart)) {
      alert("Indica um nome e uma data no formato AAAA-MM.");
      return;
    }
    const id = "R" + (residents.length + 1) + "_" + newName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_");
    
    // Generate plan considering existing residents
    const blocks = generatePlanFor(residents, newStart, newName, id);
    
    const newResident = { id, name: newName.trim(), start: newStart, generated: true, blocks };
    setResidents([...residents, newResident]);
    setSelectedId(id);
    setNewName('');
    setActiveTab('individual');
  };

  const handleDeleteResident = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Remover este residente?")) return;
    const updated = residents.filter(r => r.id !== id);
    setResidents(updated.length ? updated : SEED_DATA);
    if (selectedId === id) {
      setSelectedId(updated.length ? updated[0].id : SEED_DATA[0].id);
    }
  };

  const handleRegenerate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const r = residents.find(x => x.id === id);
    if (!r) return;
    const newBlocks = generatePlanFor(residents, r.start, r.name, r.id);
    setResidents(residents.map(res => res.id === id ? { ...res, blocks: newBlocks } : res));
  };

  const handleReset = () => {
    if (!confirm("Repor todos os dados para o exemplo inicial?")) return;
    setResidents(SEED_DATA);
    setSelectedId(SEED_DATA[0].id);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ residents, selectedId }, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "planeador_residencia_sgtf.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.residents) {
          setResidents(parsed.residents);
          setSelectedId(parsed.selectedId || parsed.residents[0]?.id);
          alert("Dados importados com sucesso.");
        }
      } catch (err) {
        alert("Erro ao ler o ficheiro JSON.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const selectedResident = residents.find(r => r.id === selectedId) || residents[0];

  // Reset editing state when resident changes
  useEffect(() => {
    setIsEditingPlan(false);
    setActiveSubTab('plan');
  }, [selectedId]);

  // --- Handlers for Editing ---
  const handleEditPlan = () => {
    if (!selectedResident) return;
    setEditingBlocks([...selectedResident.blocks.map(b => ({ ...b, id: b.id || generateId() }))]);
    setIsEditingPlan(true);
  };

  const handleSavePlan = () => {
    if (!selectedResident) return;
    setResidents(residents.map(r => r.id === selectedResident.id ? { ...r, blocks: editingBlocks, generated: false } : r));
    setIsEditingPlan(false);
  };

  const handleCancelEdit = () => {
    setIsEditingPlan(false);
  };

  const handleUpdateBlock = (id: string, field: keyof Block, value: string | number) => {
    setEditingBlocks(editingBlocks.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const handleAddBlock = () => {
    const lastBlock = editingBlocks[editingBlocks.length - 1];
    const start = lastBlock ? addMonths(lastBlock.start, lastBlock.months) : selectedResident?.start || '2026-01';
    setEditingBlocks([...editingBlocks, { id: generateId(), sector: 'INFO', start, months: 1 }]);
  };

  const handleRemoveBlock = (id: string) => {
    setEditingBlocks(editingBlocks.filter(b => b.id !== id));
  };

  // --- Render Helpers ---

  const renderIndividualPlan = () => {
    if (!selectedResident) return null;
    
    if (activeSubTab === 'evaluation') {
      return renderEvaluationTab();
    }

    const totals = summarizeMandatory(selectedResident);
    const currentYm = dateToYm(new Date());
    const completedMonths = Math.max(0, diffMonths(selectedResident.start, currentYm));
    const progressPercent = Math.min(100, Math.max(0, (completedMonths / 48) * 100));
    
    const checks = [
      { label: "Aquisição", done: totals.AQUISICAO, min: 9 },
      { label: "Distribuição", done: totals.DISTRIBUICAO, min: 4 },
      { label: "Ambulatório", done: totals.AMBULATORIO, min: 4 },
      { label: "CDP / HPV", done: totals.HPV_CDP, min: 6 },
      { label: "Farmacotecnia", done: totals.FARMACOTECNIA, min: 12 },
      { label: "Gestão / CFT", done: totals.GESTAO, min: 6 },
    ];

    return (
      <div className="space-y-6 animate-in fade-in duration-300 print:space-y-4">
        <div className="flex gap-6 border-b border-slate-200 print:hidden">
          <button 
            onClick={() => setActiveSubTab('plan')}
            className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeSubTab === 'plan' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            Plano & Progresso
          </button>
          <button 
            onClick={() => setActiveSubTab('evaluation')}
            className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeSubTab === 'evaluation' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            Avaliação & Atividades
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:shadow-none print:border-none print:p-0">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{selectedResident.name}</h2>
              <p className="text-slate-500">Início: {formatMonth(selectedResident.start)} • Fim previsto: {formatMonth(residentEnd(selectedResident))}</p>
            </div>
            <div className="flex gap-2 print:hidden">
              {!isEditingPlan && (
                <>
                  <button onClick={() => window.print()} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                    <Printer className="w-4 h-4" /> Imprimir
                  </button>
                  <button onClick={handleEditPlan} className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 text-teal-700 rounded-lg text-sm font-medium hover:bg-teal-100 transition-colors">
                    <Edit3 className="w-4 h-4" /> Editar Plano
                  </button>
                </>
              )}
              {isEditingPlan && (
                <>
                  <button onClick={handleCancelEdit} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                    <X className="w-4 h-4" /> Cancelar
                  </button>
                  <button onClick={handleSavePlan} className="flex items-center gap-2 px-3 py-1.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
                    <Save className="w-4 h-4" /> Guardar
                  </button>
                </>
              )}
            </div>
          </div>
          
          {/* Progress Dashboard */}
          {!isEditingPlan && (
            <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-teal-600" /> Progresso da Residência
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">Mês atual: {formatMonth(currentYm)}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-teal-700">{completedMonths}</span>
                  <span className="text-sm text-slate-500"> / 48 meses</span>
                </div>
              </div>
              <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-teal-500 transition-all duration-1000"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-slate-500" /> Cronograma
              </h3>
              {isEditingPlan && (
                <button onClick={handleAddBlock} className="flex items-center gap-1 px-2 py-1 bg-teal-100 text-teal-700 rounded text-xs font-medium hover:bg-teal-200 transition-colors">
                  <Plus className="w-3 h-3" /> Adicionar Bloco
                </button>
              )}
            </div>
            
            <div className="space-y-3">
              {(isEditingPlan ? editingBlocks : selectedResident.blocks).map((b: any, i: number) => {
                const meta = SECTORS[b.sector as keyof typeof SECTORS];
                
                if (isEditingPlan) {
                  return (
                    <div key={b.id || i} className="p-4 rounded-xl border bg-white border-slate-200 flex flex-wrap gap-4 items-center shadow-sm">
                      <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Setor</label>
                        <select 
                          value={b.sector} 
                          onChange={(e) => handleUpdateBlock(b.id, 'sector', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        >
                          {Object.entries(SECTORS).map(([k, v]) => (
                            <option key={k} value={k}>{v.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="w-32">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Início (AAAA-MM)</label>
                        <input 
                          type="month" 
                          value={b.start}
                          onChange={(e) => handleUpdateBlock(b.id, 'start', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>
                      <div className="w-24">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Duração</label>
                        <div className="flex items-center gap-2">
                          <input 
                            type="number" 
                            min="1"
                            value={b.months}
                            onChange={(e) => handleUpdateBlock(b.id, 'months', parseInt(e.target.value) || 1)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          />
                          <span className="text-xs text-slate-500">m</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemoveBlock(b.id)}
                        className="mt-5 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remover bloco"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={b.id || i} className={`p-4 rounded-xl border flex justify-between items-center print:break-inside-avoid ${meta?.color || 'bg-slate-50 border-slate-200'}`}>
                    <div>
                      <div className="font-semibold">{meta?.label || b.sector}</div>
                      <div className="text-sm opacity-80 mt-1">
                        {formatMonth(b.start)} → {formatMonth(blockEnd(b))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{b.months}</div>
                      <div className="text-xs uppercase tracking-wider opacity-80">Meses</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 print:hidden">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-slate-500" /> Mínimos Legais
            </h3>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
              {checks.map((check, i) => {
                const percent = Math.min(100, (check.done / check.min) * 100);
                const isComplete = check.done >= check.min;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-700">{check.label}</span>
                      <span className={`font-semibold ${isComplete ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {check.done} / {check.min}m
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${isComplete ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderEvaluationTab = () => {
    if (!selectedResident) return null;
    
    // Ensure evaluation object exists
    const ev = selectedResident.evaluation || { ap1: 0, ap2: 0, ap3: 0, ap4: 0, ap5: 0, ap6: 0, at1: 0, at2: 0 };
    const activities = selectedResident.activities || { formacao: [], palestrante: [], investigadora: [] };
    
    const handleEvalChange = (field: keyof Evaluation, value: number) => {
      const updated = { ...ev, [field]: value };
      setResidents(residents.map(r => r.id === selectedResident.id ? { ...r, evaluation: updated } : r));
    };

    const handleAddActivity = (type: 'formacao' | 'palestrante' | 'investigadora') => {
      const newActivity: ActivityRecord = {
        id: generateId(),
        date: dateToYm(new Date()),
        title: '',
        type: type
      };
      const updatedActivities = { ...activities, [type]: [...activities[type], newActivity] };
      setResidents(residents.map(r => r.id === selectedResident.id ? { ...r, activities: updatedActivities } : r));
    };

    const handleUpdateActivity = (type: 'formacao' | 'palestrante' | 'investigadora', id: string, field: keyof ActivityRecord, value: string) => {
      const updatedList = activities[type].map(a => a.id === id ? { ...a, [field]: value } : a);
      const updatedActivities = { ...activities, [type]: updatedList };
      setResidents(residents.map(r => r.id === selectedResident.id ? { ...r, activities: updatedActivities } : r));
    };

    const handleRemoveActivity = (type: 'formacao' | 'palestrante' | 'investigadora', id: string) => {
      const updatedList = activities[type].filter(a => a.id !== id);
      const updatedActivities = { ...activities, [type]: updatedList };
      setResidents(residents.map(r => r.id === selectedResident.id ? { ...r, activities: updatedActivities } : r));
    };

    const renderActivitySection = (title: string, type: 'formacao' | 'palestrante' | 'investigadora') => (
      <div className="mb-6 last:mb-0">
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-sm font-semibold text-slate-700">{title}</h4>
          <button onClick={() => handleAddActivity(type)} className="text-xs flex items-center gap-1 text-teal-600 hover:text-teal-700 font-medium bg-teal-50 px-2 py-1 rounded">
            <Plus className="w-3 h-3" /> Adicionar
          </button>
        </div>
        <div className="space-y-3">
          {activities[type].length === 0 ? (
            <div className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-lg border border-dashed border-slate-200 text-center">Nenhum registo adicionado</div>
          ) : (
            activities[type].map(act => (
              <div key={act.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex gap-3 items-start shadow-sm">
                <div className="flex-1 space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input type="month" value={act.date} onChange={e => handleUpdateActivity(type, act.id, 'date', e.target.value)} className="w-full sm:w-32 px-2 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-500" />
                    <input type="text" placeholder="Título / Descrição" value={act.title} onChange={e => handleUpdateActivity(type, act.id, 'title', e.target.value)} className="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-500" />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input type="text" placeholder="Entidade / Local" value={act.entity || ''} onChange={e => handleUpdateActivity(type, act.id, 'entity', e.target.value)} className="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-500" />
                    <input type="text" placeholder="Duração / Horas" value={act.duration || ''} onChange={e => handleUpdateActivity(type, act.id, 'duration', e.target.value)} className="w-full sm:w-24 px-2 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-500" />
                  </div>
                </div>
                <button onClick={() => handleRemoveActivity(type, act.id)} className="text-slate-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );

    const apAvg = [ev.ap1, ev.ap2, ev.ap3, ev.ap4, ev.ap5, ev.ap6].filter(v => v > 0).reduce((a, b, _, arr) => a + b / arr.length, 0);
    const atAvg = [ev.at1, ev.at2].filter(v => v > 0).reduce((a, b, _, arr) => a + b / arr.length, 0);
    const finalScore = (apAvg * 0.6) + (atAvg * 0.4);

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex gap-6 border-b border-slate-200">
          <button 
            onClick={() => setActiveSubTab('plan')}
            className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeSubTab === 'plan' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            Plano & Progresso
          </button>
          <button 
            onClick={() => setActiveSubTab('evaluation')}
            className={`pb-3 border-b-2 font-medium text-sm transition-colors ${activeSubTab === 'evaluation' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            Avaliação & Atividades
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-slate-500" /> Classificações (0-20)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3 border-b pb-2">Avaliação de Proficiência (AP)</h4>
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <div key={`ap${num}`} className="flex items-center justify-between">
                        <label className="text-sm text-slate-600">AP {num}</label>
                        <input 
                          type="number" min="0" max="20" step="0.1"
                          value={ev[`ap${num}` as keyof Evaluation] || ''}
                          onChange={(e) => handleEvalChange(`ap${num}` as keyof Evaluation, parseFloat(e.target.value) || 0)}
                          className="w-20 px-2 py-1 bg-slate-50 border border-slate-300 rounded text-sm text-right focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">Média AP</span>
                    <span className="font-bold text-slate-800">{apAvg ? apAvg.toFixed(2) : '-'}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3 border-b pb-2">Avaliação Teórica (AT)</h4>
                  <div className="space-y-3">
                    {[1, 2].map(num => (
                      <div key={`at${num}`} className="flex items-center justify-between">
                        <label className="text-sm text-slate-600">AT {num}</label>
                        <input 
                          type="number" min="0" max="20" step="0.1"
                          value={ev[`at${num}` as keyof Evaluation] || ''}
                          onChange={(e) => handleEvalChange(`at${num}` as keyof Evaluation, parseFloat(e.target.value) || 0)}
                          className="w-20 px-2 py-1 bg-slate-50 border border-slate-300 rounded text-sm text-right focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">Média AT</span>
                    <span className="font-bold text-slate-800">{atAvg ? atAvg.toFixed(2) : '-'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-6">
                <FileText className="w-5 h-5 text-slate-500" /> Registo de Atividades
              </h3>
              
              {renderActivitySection("Formação Assistida", "formacao")}
              <div className="h-px bg-slate-100 my-6"></div>
              {renderActivitySection("Formação Ministrada (Palestrante)", "palestrante")}
              <div className="h-px bg-slate-100 my-6"></div>
              {renderActivitySection("Atividade Investigadora", "investigadora")}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 p-6 rounded-xl text-white shadow-md">
              <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-1">Classificação Final</h3>
              <div className="text-4xl font-bold mb-2">
                {finalScore > 0 ? finalScore.toFixed(2) : '--'} <span className="text-lg font-normal text-slate-400">/ 20</span>
              </div>
              <p className="text-xs text-slate-400">Fórmula: (Média AP × 0.6) + (Média AT × 0.4)</p>
              
              <div className="mt-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Peso Prático (60%)</span>
                  <span className="font-medium">{apAvg ? (apAvg * 0.6).toFixed(2) : '-'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Peso Teórico (40%)</span>
                  <span className="font-medium">{atAvg ? (atAvg * 0.4).toFixed(2) : '-'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCollectiveMap = () => {
    const allMonths = new Set<string>();
    residents.forEach(r => (r.blocks || []).forEach((b: any) => monthRange(b.start, b.months).forEach(m => allMonths.add(m))));
    const months = Array.from(allMonths).sort();
    const expanded = Object.fromEntries(residents.map(r => [r.id, expandResident(r)]));

    return (
      <div className="space-y-4 animate-in fade-in duration-300">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800">Mapa Coletivo de Rotações</h2>
          <p className="text-sm text-slate-500">Visualização global para evitar sobreposições</p>
        </div>
        
        <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-sm bg-white max-h-[700px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-600 uppercase bg-slate-50 sticky top-0 z-20 shadow-sm">
              <tr>
                <th className="px-4 py-3 font-semibold sticky left-0 bg-slate-50 z-30 border-r border-slate-200 w-32">Mês</th>
                {residents.map(r => (
                  <th key={r.id} className="px-4 py-3 font-semibold min-w-[140px] border-b border-slate-200">
                    {r.name.split(' ')[0]} {r.name.split(' ').length > 1 ? r.name.split(' ').pop() : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {months.map(m => (
                <tr key={m} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-700 sticky left-0 bg-white z-10 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    {formatMonth(m)}
                  </td>
                  {residents.map(r => {
                    const s = expanded[r.id][m];
                    const meta = s ? SECTORS[s as keyof typeof SECTORS] : null;
                    return (
                      <td key={r.id} className="px-2 py-2">
                        {s ? (
                          <div className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-center truncate ${meta?.color || 'bg-slate-100 text-slate-800 border-slate-200'}`} title={meta?.label || s}>
                            {meta?.short || s}
                          </div>
                        ) : (
                          <div className="text-center text-slate-300">—</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSectorCalendar = () => {
    const allMonths = new Set<string>();
    residents.forEach(r => (r.blocks || []).forEach((b: any) => monthRange(b.start, b.months).forEach(m => allMonths.add(m))));
    const months = Array.from(allMonths).sort();
    const expanded = Object.fromEntries(residents.map(r => [r.id, expandResident(r)]));

    const sectorData: Record<string, Record<string, string[]>> = {};
    Object.keys(SECTORS).forEach(s => sectorData[s] = {});
    
    months.forEach(m => {
      Object.keys(SECTORS).forEach(s => {
        sectorData[s][m] = [];
      });
      residents.forEach(r => {
        if (expanded[r.id] && expanded[r.id][m]) {
          const s = expanded[r.id][m];
          if (sectorData[s]) {
            sectorData[s][m].push(r.name);
          }
        }
      });
    });

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800">Calendário por Setor</h2>
          <p className="text-sm text-slate-500">Ocupação e próximos residentes</p>
        </div>

        <div className="space-y-8">
          {Object.entries(SECTORS).map(([sectorKey, meta]) => {
            const activeMonths = months.filter(m => sectorData[sectorKey][m].length > 0);
            if (activeMonths.length === 0) return null;
            
            const firstIdx = months.indexOf(activeMonths[0]);
            const lastIdx = months.indexOf(activeMonths[activeMonths.length - 1]);
            const sectorMonths = months.slice(firstIdx, lastIdx + 1);

            return (
              <div key={sectorKey} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className={`px-4 py-3 border-b flex justify-between items-center ${meta.color.split(' ')[0]} bg-opacity-50`}>
                  <h3 className="font-bold text-slate-800">{meta.label}</h3>
                  <span className="text-xs font-medium px-2 py-1 bg-white rounded-md shadow-sm text-slate-600">
                    {meta.mandatory ? 'Obrigatório' : 'Opcional'}
                  </span>
                </div>
                <div className="overflow-x-auto custom-scrollbar">
                  <div className="flex min-w-max p-4 gap-2">
                    {sectorMonths.map(m => {
                      const occupants = sectorData[sectorKey][m];
                      const count = occupants.length;
                      return (
                        <div key={m} className={`w-28 flex-shrink-0 border rounded-lg overflow-hidden ${count > 0 ? 'border-teal-200 shadow-sm' : 'border-slate-100'}`}>
                          <div className={`text-xs font-semibold text-center py-1.5 border-b ${count > 0 ? 'bg-teal-50 text-teal-800 border-teal-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                            {formatMonth(m)}
                          </div>
                          <div className="p-2 bg-white min-h-[60px] flex flex-col gap-1 justify-center items-center">
                            {count > 0 ? (
                              <>
                                <div className="text-lg font-bold text-slate-700">{count}</div>
                                <div className="text-[10px] text-slate-500 text-center leading-tight truncate w-full" title={occupants.join(', ')}>
                                  {occupants.map(name => name.split(' ')[0]).join(', ')}
                                </div>
                              </>
                            ) : (
                              <div className="text-slate-300 text-xs">-</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderObjectives = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h2 className="text-xl font-bold text-slate-800 mb-6">Objetivos de Formação por Setor</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(SECTORS).map(([key, meta]) => (
          <div key={key} className={`p-5 rounded-xl border bg-white shadow-sm ${meta.color.split(' ')[2]}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-3 h-3 rounded-full ${meta.color.split(' ')[0]}`}></div>
              <h3 className="font-bold text-slate-800">{meta.label}</h3>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Fundamentação</h4>
                <p className="text-sm text-slate-700 leading-relaxed">{meta.theory}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Objetivos</h4>
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                  {meta.objectives.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row">
      
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-teal-600 text-white p-2 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-800 leading-tight">Residência<br/>Farmacêutica</h1>
          </div>
          <p className="text-xs text-slate-500">Planeador SGTF</p>
        </div>

        <div className="p-4 border-b border-slate-200 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Adicionar Residente
          </h3>
          <form onSubmit={handleAddResident} className="space-y-3">
            <div>
              <input 
                type="text" 
                placeholder="Nome (ex: João Silva)" 
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex gap-2">
              <input 
                type="month" 
                value={newStart}
                onChange={e => setNewStart(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              />
              <button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                Adicionar
              </button>
            </div>
          </form>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" /> Residentes ({residents.length})
          </h3>
          {residents.map(r => {
            const totals = summarizeMandatory(r);
            const pending = Math.max(0, 9-totals.AQUISICAO) + Math.max(0, 4-totals.DISTRIBUICAO) + Math.max(0, 4-totals.AMBULATORIO) + Math.max(0, 6-totals.HPV_CDP) + Math.max(0, 12-totals.FARMACOTECNIA) + Math.max(0, 6-totals.GESTAO);
            
            return (
              <div 
                key={r.id}
                onClick={() => { setSelectedId(r.id); setActiveTab('individual'); }}
                className={`p-3 rounded-xl border cursor-pointer transition-all duration-200 group ${
                  selectedId === r.id 
                    ? 'bg-teal-50 border-teal-200 shadow-sm ring-1 ring-teal-500/20' 
                    : 'bg-white border-slate-200 hover:border-teal-300 hover:shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className={`font-semibold text-sm ${selectedId === r.id ? 'text-teal-900' : 'text-slate-800'}`}>
                    {r.name}
                  </div>
                  <button 
                    onClick={(e) => handleDeleteResident(r.id, e)}
                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remover residente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs text-slate-500 mb-2">
                  {formatMonth(r.start)} → {formatMonth(residentEnd(r))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pending > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
                      <AlertCircle className="w-3 h-3" /> Faltam {pending}m
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Mínimos OK
                    </span>
                  )}
                  {r.generated && (
                    <button 
                      onClick={(e) => handleRegenerate(r.id, e)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 transition-colors"
                      title="Regerar plano para evitar sobreposições atuais"
                    >
                      <RefreshCw className="w-3 h-3" /> Regerar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
          <div className="flex gap-2">
            <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              <Download className="w-3.5 h-3.5" /> Exportar
            </button>
            <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Importar
              <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleImport} />
            </label>
          </div>
          <button onClick={handleReset} className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-800 text-white rounded-lg text-xs font-medium hover:bg-slate-700 transition-colors">
            <RotateCcw className="w-3.5 h-3.5" /> Repor Dados Iniciais
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navigation */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-6 sticky top-0 z-10 print:hidden overflow-x-auto">
          <button 
            onClick={() => setActiveTab('individual')}
            className={`flex items-center gap-2 pb-4 -mb-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'individual' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <UserPlus className="w-4 h-4" /> Plano Individual
          </button>
          <button 
            onClick={() => setActiveTab('collective')}
            className={`flex items-center gap-2 pb-4 -mb-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'collective' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Users className="w-4 h-4" /> Mapa Coletivo
          </button>
          <button 
            onClick={() => setActiveTab('sector-calendar')}
            className={`flex items-center gap-2 pb-4 -mb-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'sector-calendar' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Calendar className="w-4 h-4" /> Calendário por Setor
          </button>
          <button 
            onClick={() => setActiveTab('objectives')}
            className={`flex items-center gap-2 pb-4 -mb-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'objectives' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <BookOpen className="w-4 h-4" /> Objetivos
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 print:p-0 print:overflow-visible">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'individual' && renderIndividualPlan()}
            {activeTab === 'collective' && renderCollectiveMap()}
            {activeTab === 'sector-calendar' && renderSectorCalendar()}
            {activeTab === 'objectives' && renderObjectives()}
          </div>
        </div>
      </main>
    </div>
  );
}
