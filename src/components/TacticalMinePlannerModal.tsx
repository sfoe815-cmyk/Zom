import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Language, PlannedTacticalMine } from '../types/game';
import { audio } from '../utils/audio';
import { subscribeMineSpritesReady, drawMineSpriteWithLed, MineIconPreview } from '../utils/mineSprites';
import supermarketReplicaBg from '../assets/images/warehouse_barricade_bg_1794769010468.jpg';
import { X, Trash2, Flame, Check, MapPin, RotateCcw } from 'lucide-react';

interface TacticalMinePlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  mines: PlannedTacticalMine[];
  onSaveMines: (nextMines: PlannedTacticalMine[]) => void;
  onSaveAndStartNight?: (nextMines: PlannedTacticalMine[]) => void;
  language: Language;
  day: number;
}

const ARENA_W = 1000;
const ARENA_H = 540;
const MIN_X = 325;
const MAX_X = 935;
const MIN_Y = 140;
const MAX_Y = 475;

export const EXPLOSIVE_MINE_RADIUS = 85;
export const GLUE_ZONE_W = 110;
export const GLUE_ZONE_H = 240;

function clampMinePos(kind: 'explosive' | 'glue', x: number, y: number): { x: number; y: number } {
  if (kind === 'glue') {
    const cx = Math.max(MIN_X + 20, Math.min(MAX_X - 15, x));
    const cy = Math.max(245, Math.min(370, y));
    return { x: Math.round(cx), y: Math.round(cy) };
  }
  const cx = Math.max(MIN_X + 20, Math.min(MAX_X, x));
  const cy = Math.max(MIN_Y, Math.min(MAX_Y, y));
  return { x: Math.round(cx), y: Math.round(cy) };
}

export const TacticalMinePlannerModal: React.FC<TacticalMinePlannerModalProps> = ({
  isOpen,
  onClose,
  mines,
  onSaveMines,
  onSaveAndStartNight,
  language,
  day
}) => {
  const isAr = language === 'ar';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const [bgLoaded, setBgLoaded] = useState(false);

  const [draftMines, setDraftMines] = useState<PlannedTacticalMine[]>(mines);
  const [selectedBrush, setSelectedBrush] = useState<'explosive' | 'glue'>('glue');
  const [selectedMineIndex, setSelectedMineIndex] = useState<number>(0);
  const draggingIndexRef = useRef<number | null>(null);
  const hasChangedRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setDraftMines(mines.map(m => ({ ...m })));
      setSelectedMineIndex(0);
      draggingIndexRef.current = null;
      hasChangedRef.current = false;
    }
  }, [isOpen, mines]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      bgImgRef.current = img;
      setBgLoaded(true);
    };
    img.src = supermarketReplicaBg;
    if (img.complete && img.naturalWidth > 0) {
      bgImgRef.current = img;
      setBgLoaded(true);
    }
  }, []);

  const drawPlannerMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, ARENA_W, ARENA_H);
    ctx.imageSmoothingEnabled = false;

    if (bgImgRef.current && bgImgRef.current.complete && bgImgRef.current.naturalWidth > 0) {
      ctx.drawImage(bgImgRef.current, 0, 0, ARENA_W, ARENA_H);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 140, ARENA_W, ARENA_H - 140);
    }

    // Subtle dark overlay for crisp visibility of tactical zones
    ctx.fillStyle = 'rgba(2, 6, 23, 0.22)';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);

    // Highlight valid placement zone boundary lightly
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(MIN_X - 10, MIN_Y - 12, MAX_X - MIN_X + 25, MAX_Y - MIN_Y + 24);
    ctx.setLineDash([]);
    ctx.restore();

    // Draw each placed mine AND its exact range (ONLY visible in planner, NEVER in night combat!)
    draftMines.forEach((mine, idx) => {
      const isSelected = idx === selectedMineIndex;
      ctx.save();

      if (mine.kind === 'explosive') {
        // Exact red circle range matching screenshot (r = 85px)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, EXPLOSIVE_MINE_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isSelected ? '#fca5a5' : '#ef4444';
        ctx.lineWidth = isSelected ? 4 : 3;
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, EXPLOSIVE_MINE_RADIUS, 0, Math.PI * 2);
        ctx.stroke();

        // Inner pulse ring
        ctx.strokeStyle = 'rgba(254, 202, 202, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, EXPLOSIVE_MINE_RADIUS * 0.52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Physical tin-can explosive mine sprite with blinking red LED
        drawMineSpriteWithLed(ctx, 'explosive', mine.x, mine.y, performance.now(), 36, idx * 280);
      } else {
        // Glue / Adhesive Mine: Exact vertical black zone (w = 110, h = 240) covering aisles
        const halfW = GLUE_ZONE_W / 2;
        const halfH = GLUE_ZONE_H / 2;
        const rx = mine.x - halfW;
        const ry = Math.max(125, Math.min(ARENA_H - GLUE_ZONE_H - 18, mine.y - halfH));

        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.beginPath();
        ctx.roundRect(rx, ry, GLUE_ZONE_W, GLUE_ZONE_H, 10);
        ctx.fill();

        ctx.strokeStyle = isSelected ? '#facc15' : '#000000';
        ctx.lineWidth = isSelected ? 4.5 : 4;
        ctx.beginPath();
        ctx.roundRect(rx, ry, GLUE_ZONE_W, GLUE_ZONE_H, 10);
        ctx.stroke();

        // Inner dashed black/amber guide
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(rx + 4, ry + 4, GLUE_ZONE_W - 8, GLUE_ZONE_H - 8);
        ctx.setLineDash([]);

        // Center orange-glue disc mine sprite with blinking red LED
        const centerY = ry + GLUE_ZONE_H / 2;
        drawMineSpriteWithLed(ctx, 'glue', mine.x, centerY, performance.now(), 40, idx * 280);
      }

      // Label tag above mine
      ctx.font = 'bold 13px "Tajawal", sans-serif';
      ctx.textAlign = 'center';
      const label =
        mine.kind === 'explosive'
          ? (isAr ? `لغم متفجر #${idx + 1}` : `Explosive #${idx + 1}`)
          : (isAr ? `لغم صمغ #${idx + 1}` : `Glue #${idx + 1}`);
      const tagY = mine.kind === 'explosive' ? mine.y - EXPLOSIVE_MINE_RADIUS - 10 : Math.max(24, mine.y - GLUE_ZONE_H / 2 - 10);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(mine.x - 56, tagY - 15, 112, 20);
      ctx.fillStyle = mine.kind === 'explosive' ? '#fca5a5' : '#fde047';
      ctx.fillText(label, mine.x, tagY);

      ctx.restore();
    });
  }, [draftMines, selectedMineIndex, isAr, bgLoaded]);

  useEffect(() => {
    if (!isOpen) return;
    drawPlannerMap();
    const unsub = subscribeMineSpritesReady(() => drawPlannerMap());
    const ledInterval = window.setInterval(() => {
      drawPlannerMap();
    }, 80);
    return () => {
      unsub();
      window.clearInterval(ledInterval);
    };
  }, [isOpen, drawPlannerMap]);

  if (!isOpen) return null;

  const getCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 560, y: 310 };
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * ARENA_W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * ARENA_H;
    return { x, y };
  };

  const handlePointerDown = (clientX: number, clientY: number) => {
    const { x, y } = getCanvasCoords(clientX, clientY);

    // Check if user tapped/clicked near an existing mine to select & drag it
    let hitIdx = -1;
    let bestDist = Infinity;
    draftMines.forEach((m, i) => {
      const d = Math.hypot(m.x - x, m.y - y);
      const hitThreshold = m.kind === 'glue' ? 56 : 46;
      if (d <= hitThreshold && d < bestDist) {
        bestDist = d;
        hitIdx = i;
      }
    });

    if (hitIdx !== -1) {
      setSelectedMineIndex(hitIdx);
      draggingIndexRef.current = hitIdx;
      audio.playMechanicalClick();
      return;
    }

    // If fewer than 2 mines placed, add new mine of selectedBrush at clicked location
    if (draftMines.length < 2) {
      const pos = clampMinePos(selectedBrush, x, y);
      const created: PlannedTacticalMine = {
        id: `tactic_${Date.now()}_${Math.random()}`,
        kind: selectedBrush,
        x: pos.x,
        y: pos.y
      };
      const next = [...draftMines, created];
      hasChangedRef.current = true;
      setDraftMines(next);
      setSelectedMineIndex(next.length - 1);
      draggingIndexRef.current = next.length - 1;
      audio.playMechanicalClick();
      return;
    }

    // Already 2 mines placed: reposition the currently selected mine (fast 1-tap relocation!)
    const targetIdx = Math.min(selectedMineIndex, draftMines.length - 1);
    const targetMine = draftMines[targetIdx];
    const pos = clampMinePos(targetMine.kind, x, y);
    hasChangedRef.current = true;
    setDraftMines(prev =>
      prev.map((m, i) => (i === targetIdx ? { ...m, x: pos.x, y: pos.y } : m))
    );
    draggingIndexRef.current = targetIdx;
    audio.playMechanicalClick();
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    const dragIdx = draggingIndexRef.current;
    if (dragIdx === null) return;
    const { x, y } = getCanvasCoords(clientX, clientY);
    hasChangedRef.current = true;
    setDraftMines(prev =>
      prev.map((m, i) => {
        if (i !== dragIdx) return m;
        const pos = clampMinePos(m.kind, x, y);
        return { ...m, x: pos.x, y: pos.y };
      })
    );
  };

  const handlePointerUp = () => {
    draggingIndexRef.current = null;
  };

  const handleToggleMineType = (idx: number, nextKind: 'explosive' | 'glue') => {
    hasChangedRef.current = true;
    audio.playMechanicalClick();
    setDraftMines(prev =>
      prev.map((m, i) => {
        if (i !== idx) return m;
        const pos = clampMinePos(nextKind, m.x, m.y);
        return { ...m, kind: nextKind, x: pos.x, y: pos.y };
      })
    );
  };

  const handleRemoveMine = (idx: number) => {
    hasChangedRef.current = true;
    audio.playMechanicalClick();
    setDraftMines(prev => prev.filter((_, i) => i !== idx));
    setSelectedMineIndex(0);
  };

  const handleQuickPreset = (preset: 'two_glue' | 'two_explosive' | 'one_each') => {
    hasChangedRef.current = true;
    audio.playMechanicalClick();
    if (preset === 'two_glue') {
      setDraftMines([
        { id: `t1_${Date.now()}`, kind: 'glue', x: 520, y: 310 },
        { id: `t2_${Date.now() + 1}`, kind: 'glue', x: 740, y: 310 }
      ]);
    } else if (preset === 'two_explosive') {
      setDraftMines([
        { id: `t1_${Date.now()}`, kind: 'explosive', x: 510, y: 225 },
        { id: `t2_${Date.now() + 1}`, kind: 'explosive', x: 510, y: 400 }
      ]);
    } else {
      setDraftMines([
        { id: `t1_${Date.now()}`, kind: 'glue', x: 640, y: 310 },
        { id: `t2_${Date.now() + 1}`, kind: 'explosive', x: 470, y: 310 }
      ]);
    }
    setSelectedMineIndex(0);
  };

  const remainingSlots = Math.max(0, 2 - draftMines.length);
  const hasPreviousSaved = mines.length > 0 && !hasChangedRef.current;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-4xl bg-slate-950 border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-lg">
              💣
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                {isAr
                  ? `تخطيط الألغام التكتيكية — الليلة ${day} (2/2 مجاناً)`
                  : `Tactical Mine Planner — Night ${day} (2 Free)`}
              </h2>
              <p className="text-[11px] text-slate-400">
                {isAr
                  ? 'اضغط أو اسحب على خريطة السوبرماركت الفارغة لوضع لغمين. يظهر مدى الألغام هنا فقط ويختفي أثناء القتال الليلي!'
                  : 'Click or drag on the empty store map to position 2 mines. Range is shown only during planning and hidden during night combat!'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-3">
          {/* Brush & Quick Presets Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-300">
                {isAr ? 'اختر نوع اللغم للوضع:' : 'Place Mine Type:'}
              </span>
              <button
                type="button"
                onClick={() => setSelectedBrush('glue')}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all ${
                  selectedBrush === 'glue'
                    ? 'bg-yellow-400/20 border-yellow-400 text-yellow-200 shadow-sm'
                    : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <MineIconPreview kind="glue" className="w-6 h-5" />
                <span>{isAr ? 'لغم صمغ/غراء (تثبيت 6ث بدون ضرر)' : 'Glue Mine (6s Root, 0 DMG)'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedBrush('explosive')}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all ${
                  selectedBrush === 'explosive'
                    ? 'bg-red-500/20 border-red-400 text-red-200 shadow-sm'
                    : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <MineIconPreview kind="explosive" className="w-6 h-5" />
                <span>{isAr ? 'لغم متفجر (ضرر مساحة)' : 'Explosive Mine (Blast Radius)'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickPreset('two_glue')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-yellow-300 font-bold"
              >
                {isAr ? '2 صمغ' : '2 Glue'}
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset('one_each')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold"
              >
                {isAr ? '1 صمغ + 1 متفجر' : '1+1 Mix'}
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset('two_explosive')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-red-300 font-bold"
              >
                {isAr ? '2 متفجر' : '2 Explosive'}
              </button>
              {draftMines.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    hasChangedRef.current = true;
                    setDraftMines([]);
                  }}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-red-950/60 border border-slate-700 text-slate-400 hover:text-red-300"
                  title={isAr ? 'مسح الكل' : 'Clear All'}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Empty Supermarket Map Canvas */}
          <div className="relative rounded-xl overflow-hidden border-2 border-slate-700 bg-slate-900 select-none">
            <canvas
              ref={canvasRef}
              width={ARENA_W}
              height={ARENA_H}
              onMouseDown={e => handlePointerDown(e.clientX, e.clientY)}
              onMouseMove={e => handlePointerMove(e.clientX, e.clientY)}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={e => {
                if (e.touches[0]) {
                  e.preventDefault();
                  handlePointerDown(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchMove={e => {
                if (e.touches[0]) {
                  e.preventDefault();
                  handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchEnd={handlePointerUp}
              className="w-full h-auto block cursor-crosshair touch-none"
            />
            <div className="px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {remainingSlots > 0
                  ? (isAr
                      ? `متبقي لك ${remainingSlots} لغم — اضغط داخل المستطيل المتقطع على الخريطة للوضع`
                      : `${remainingSlots} mine(s) left — tap inside the highlighted floor zone to plant`)
                  : (isAr
                      ? 'تم توزيع اللغمين (2/2) — اسحب أي لغم أو اضغط مكاناً جديداً لتغيير موقعه'
                      : '2/2 Mines positioned — drag any mine or tap to relocate')}
              </span>
              <span className="font-mono font-bold text-amber-400">
                {draftMines.length} / 2
              </span>
            </div>
          </div>

          {/* Placed Mines Quick Editor Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[0, 1].map(slotIdx => {
              const mine = draftMines[slotIdx];
              if (!mine) {
                return (
                  <div
                    key={slotIdx}
                    className="p-3 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 flex items-center justify-center text-xs text-slate-500 gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>
                      {isAr ? `اللغم #${slotIdx + 1}: اضغط على الخريطة لوضعه` : `Mine #${slotIdx + 1}: Tap map to place`}
                    </span>
                  </div>
                );
              }
              const isSelected = selectedMineIndex === slotIdx;
              return (
                <div
                  key={mine.id}
                  onClick={() => setSelectedMineIndex(slotIdx)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-400'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border p-1 ${
                        mine.kind === 'explosive'
                          ? 'bg-red-500/15 border-red-500/60'
                          : 'bg-slate-950 border-yellow-400/70'
                      }`}
                    >
                      <MineIconPreview kind={mine.kind} className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {mine.kind === 'explosive'
                          ? (isAr ? 'لغم متفجر (دائرة حمراء)' : 'Explosive Mine')
                          : (isAr ? 'لغم صمغ/غراء (منطقة سوداء 6ث)' : 'Glue Mine (6s Freeze)')}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        X: {mine.x} · Y: {mine.y}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleToggleMineType(slotIdx, 'glue')}
                      className={`px-2 py-1 rounded text-[10px] font-bold border ${
                        mine.kind === 'glue'
                          ? 'bg-yellow-400/25 border-yellow-400 text-yellow-200'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {isAr ? 'صمغ' : 'Glue'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleMineType(slotIdx, 'explosive')}
                      className={`px-2 py-1 rounded text-[10px] font-bold border ${
                        mine.kind === 'explosive'
                          ? 'bg-red-500/25 border-red-400 text-red-200'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {isAr ? 'متفجر' : 'Blast'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveMine(slotIdx)}
                      className="p-1 rounded bg-slate-800 hover:bg-red-900/70 text-slate-400 hover:text-red-300 border border-slate-700"
                      title={isAr ? 'إزالة اللغم' : 'Remove mine'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              onSaveMines(draftMines);
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'حفظ المواقع فقط' : 'Save Positions Only'}</span>
          </button>

          {onSaveAndStartNight && (
            <button
              type="button"
              onClick={() => {
                onSaveAndStartNight(draftMines);
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-red-950/60 transition-all ms-auto"
            >
              <Flame className="w-4 h-4 text-amber-300" />
              <span>
                {hasPreviousSaved
                  ? (isAr ? 'إبقاء نفس المواقع وبدء الليلة ⚡' : 'Keep Same Mines & Start Night ⚡')
                  : (isAr ? `تأكيد الألغام (${draftMines.length}/2) وبدء الليلة` : `Confirm (${draftMines.length}/2) & Start Night`)}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
