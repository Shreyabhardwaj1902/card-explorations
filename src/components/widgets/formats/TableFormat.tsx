import React, { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "../../ui/utils";
import { BaseFormatWidget } from "./BaseFormatWidget";
import {
  IconTable,
  IconSync,
  IconFunnel,
  IconArrowsDownUp,
  IconRectanglesTwoLinesFour,
  IconEyeOpenSlash,
  IconBookmark,
  IconTextLinesThree,
  IconSelect,
  IconLink,
  IconUser,
  IconPlus,
  TableMenuIcon,
  IconHash,
  IconList,
  IconCheckSquare,
  IconSigma,
  IconArrowUpRight,
  IconTag,
  IconCalendarBlank,
  IconArrowRight,
  IconArrowLeft,
  IconListChecks,
  IconSparkles,
  IconCheck,
  IconX,
  IconKanban,
} from "./FormatIcons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "../../ui/dropdown-menu";

// --- Types ---

type ColumnType =
  | 'text'
  | 'number'
  | 'select'
  | 'multiSelect'
  | 'date'
  | 'person'
  | 'link'
  | 'tags'
  | 'blocking'
  | 'blockedBy'
  | 'parent'
  | 'child'
  | 'formula'
  | 'relatesTo';

interface Column {
  id: string;
  type: ColumnType;
  label: string;
  width: number;
  isPrimary?: boolean;
  options?: string[];
}

interface Row {
  id: string;
  [key: string]: any;
}

type AIRowState = 'normal' | 'ai-editing' | 'ai-review';

interface AIRowInfo {
  state: AIRowState;
  originalValues: Record<string, any>;
  changedCells: Set<string>;
}

type ViewMode = 'table' | 'kanban';

// --- Constants ---

const DEFAULT_COLUMNS: Column[] = [
  { id: 'c1', type: 'text', label: 'Title', width: 220, isPrimary: true },
  { id: 'c2', type: 'person', label: 'RACI', width: 180 },
  { id: 'c3', type: 'tags', label: 'Function', width: 160 },
  { id: 'c4', type: 'number', label: 'Reach', width: 100 },
  { id: 'c5', type: 'number', label: 'Impact', width: 100 },
  { id: 'c6', type: 'number', label: 'Confidence', width: 120 },
  { id: 'c7', type: 'number', label: 'Effort', width: 100 },
  { id: 'c8', type: 'number', label: 'Likes', width: 100 },
  { id: 'c9', type: 'number', label: 'Error count', width: 120 },
];

const DEFAULT_ROWS: Row[] = [
  { id: 'r1', c1: "Refining the car's aerodynamics", c2: 'Zak Brown', c3: 'Form factor', c4: 200, c5: 2.5, c6: 0.75, c7: 4, c8: 34, c9: 2 },
  { id: 'r2', c1: 'Enhancing the efficiency of the engine', c2: 'Oscar Piastri', c3: 'Engine efficiency', c4: 150, c5: 2, c6: 0.5, c7: 20, c8: 12, c9: 8 },
  { id: 'r3', c1: 'Integrating advanced telemetry systems', c2: 'Jenson Button', c3: 'Driver input', c4: 80, c5: 1.5, c6: 0.8, c7: 8, c8: 27, c9: 5 },
  { id: 'r4', c1: 'Fine-tuning the suspension setup', c2: 'Niki Lauda', c3: 'Handling balance', c4: 200, c5: 3, c6: 0.9, c7: 44, c8: 45, c9: 1 },
  { id: 'r5', c1: 'Implementing innovative cooling solutions', c2: 'Mika Hakkinen', c3: 'Form factor', c4: 49, c5: 2, c6: 0.75, c7: 12, c8: 8, c9: 11 },
  { id: 'r6', c1: 'Implementing predictive maintenance', c2: 'Oscar Piastri', c3: 'Analytics', c4: 40, c5: 1, c6: 0.65, c7: 5, c8: 19, c9: 3 },
  { id: 'r7', c1: 'Developing more efficient energy recovery', c2: 'Zak Brown', c3: 'Handling balance', c4: 30, c5: 2, c6: 0.8, c7: 6, c8: 22, c9: 7 },
];

// Fake AI edit values — what the AI "writes" into cells
const AI_EDITS: Record<string, Record<string, any>> = {
  'r2': { c4: 185, c5: 2.8, c9: 3 },
  'r4': { c1: 'Optimizing suspension geometry via CFD', c7: 38, c8: 52 },
  'r5': { c3: 'Engine efficiency', c6: 0.88, c9: 4 },
  'r7': { c4: 55, c5: 2.5, c8: 31 },
};

const FIELD_TYPES: { label: string; type: ColumnType; icon: React.ComponentType<any>; group: 'Miro' | 'Custom' }[] = [
  { label: 'Tags', type: 'tags', icon: IconList, group: 'Miro' },
  { label: 'Blocking', type: 'blocking', icon: IconArrowRight, group: 'Miro' },
  { label: 'Blocked by', type: 'blockedBy', icon: IconArrowLeft, group: 'Miro' },
  { label: 'Parent', type: 'parent', icon: IconArrowUpRight, group: 'Miro' },
  { label: 'Child', type: 'child', icon: IconArrowUpRight, group: 'Miro' },
  { label: 'Text', type: 'text', icon: IconTextLinesThree, group: 'Custom' },
  { label: 'Number', type: 'number', icon: IconHash, group: 'Custom' },
  { label: 'Select', type: 'select', icon: IconSelect, group: 'Custom' },
  { label: 'Multiple select', type: 'multiSelect', icon: IconListChecks, group: 'Custom' },
  { label: 'Date', type: 'date', icon: IconCalendarBlank, group: 'Custom' },
  { label: 'Person', type: 'person', icon: IconUser, group: 'Custom' },
  { label: 'Link', type: 'link', icon: IconLink, group: 'Custom' },
  { label: 'Formula', type: 'formula', icon: IconSigma, group: 'Custom' },
  { label: 'Relates to', type: 'relatesTo', icon: IconArrowUpRight, group: 'Custom' },
];

const TAG_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  'Form factor':       { bg: '#C8F7DC', text: '#1B6D3A', dot: '#34c759' },
  'Engine efficiency': { bg: '#F0D5A8', text: '#6B4415', dot: '#C8922A' },
  'Driver input':      { bg: '#E4EDA2', text: '#4A5C0F', dot: '#8AAD1A' },
  'Handling balance':  { bg: '#C5D0F0', text: '#2E3D82', dot: '#6B82D6' },
  'Analytics':         { bg: '#F2C4E0', text: '#8B1A5A', dot: '#D44A9A' },
};

// --- Components ---

function HeaderButton({ icon, onClick, active, className: extraClass }: { icon: React.ReactNode; onClick?: () => void; active?: boolean; className?: string }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "size-[32px] bg-[var(--background)] rounded-[var(--radius-sm)] flex items-center justify-center cursor-pointer transition-colors",
        active
          ? "text-[#7B3FE4] bg-[#F0EEF6]"
          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]",
        extraClass
      )}
    >
      <div className="size-4 flex items-center justify-center">{icon}</div>
    </div>
  );
}

function HeaderCell({
  column,
  onResize
}: {
  column: Column;
  onResize: (newWidth: number) => void
}) {
  const Icon = getIconForType(column.type);
  const [isResizing, setIsResizing] = useState(false);
  const startXRef = useRef<number>(0);
  const startWidthRef = useRef<number>(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    startXRef.current = e.clientX;
    startWidthRef.current = column.width;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const diff = moveEvent.clientX - startXRef.current;
      const newWidth = Math.max(50, startWidthRef.current + diff);
      onResize(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      className={cn(
        "h-[44px] bg-[var(--background)] flex items-center px-2 gap-2 overflow-hidden border-r border-transparent hover:border-[var(--border)] group relative",
        column.isPrimary ? "pl-[44px]" : "justify-center"
      )}
      style={{ width: column.width, minWidth: column.width }}
    >
      <div className="size-4 text-[var(--muted-foreground)] flex items-center justify-center shrink-0">
        <Icon />
      </div>
      <span className="text-[14px] font-semibold text-[var(--muted-foreground)] whitespace-nowrap overflow-hidden text-ellipsis font-[family-name:var(--font-noto)]">
        {column.label}
      </span>

      <div
        className={cn(
          "absolute right-0 top-0 bottom-0 w-[4px] cursor-col-resize z-10 hover:bg-[var(--primary)] opacity-0 hover:opacity-100 transition-opacity nodrag",
          isResizing && "bg-[var(--primary)] opacity-100"
        )}
        onMouseDown={handleMouseDown}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

function getIconForType(type: ColumnType) {
  const field = FIELD_TYPES.find(f => f.type === type);
  return field ? field.icon : IconTextLinesThree;
}

// --- Cell Renderers ---

const CellContent = ({
  value,
  type,
  isEditing,
  onChange,
  onBlur,
  aiThinking,
  aiChanged,
}: {
  value: any;
  type: ColumnType;
  isEditing: boolean;
  onChange: (val: any) => void;
  onBlur: () => void;
  aiThinking?: boolean;
  aiChanged?: boolean;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        className="w-full h-full bg-white px-1 outline-none border border-[var(--primary)] rounded-sm font-[family-name:var(--font-noto)] text-[14px]"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onBlur();
        }}
      />
    );
  }

  if (!value) return <div className="h-4" />;

  // AI text colors — applied via inline style to guarantee they show
  const aiTextStyle: React.CSSProperties = aiThinking
    ? { color: '#A78BDB', animation: 'ai-text-pulse 1.5s ease-in-out infinite' }
    : aiChanged
      ? { color: '#7B3FE4' }
      : {};

  switch (type) {
    case 'select':
    case 'multiSelect':
    case 'tags': {
      const tagStyle = TAG_STYLES[value as string] || { bg: '#f0f0f0', text: '#555', dot: '#aaa' };
      const finalBg = aiChanged ? '#F0EEF6' : aiThinking ? tagStyle.bg : tagStyle.bg;
      const finalColor = aiChanged ? '#7B3FE4' : aiThinking ? '#A78BDB' : tagStyle.text;
      return (
         <div
           className="px-2 py-1 rounded-[4px] text-[14px] whitespace-nowrap font-[family-name:var(--font-noto)] inline-flex items-center"
           style={{
             backgroundColor: finalBg,
             color: finalColor,
             ...(aiThinking ? { animation: 'ai-text-pulse 1.5s ease-in-out infinite' } : {}),
           }}
         >
           {value}
         </div>
      );
    }
    case 'link':
      return (
         <div className="bg-[var(--secondary)] rounded-full px-2 py-1 flex items-center gap-1 max-w-full inline-flex">
            <div className="size-4 rounded-full bg-blue-200 shrink-0" />
            <span className="text-[14px] truncate font-[family-name:var(--font-noto)] text-blue-600 underline decoration-blue-300" style={aiTextStyle}>{value}</span>
         </div>
      );
    case 'person': {
      const AVATAR_COLORS = ["#1A73E8","#E8453C","#F5A623","#0B8043","#8E24AA","#00897B","#D81B60","#6D4C41"];
      const name = String(value);
      let hash = 0;
      for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
      const bg = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
      const parts = name.trim().split(/\s+/);
      const initials = parts.length === 1 ? parts[0][0].toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      return (
         <div className="bg-[var(--secondary)] rounded-full flex items-center max-w-full inline-flex" style={{ padding: '2px 14px 2px 2px', gap: 8 }}>
            <div className="size-7 rounded-full shrink-0 flex items-center justify-center text-white text-[11px] font-semibold select-none leading-none" style={{ backgroundColor: bg }}>{initials}</div>
            <span className="text-[14px] truncate font-[family-name:var(--font-noto)]" style={aiTextStyle}>{value}</span>
         </div>
      );
    }
    case 'number':
      return <span className="text-[14px] font-mono" style={{ color: (aiThinking || aiChanged) ? undefined : 'var(--foreground)', ...aiTextStyle }}>{value}</span>;
    default:
      return <span className="text-[14px] truncate font-[family-name:var(--font-noto)]" style={{ color: (aiThinking || aiChanged) ? undefined : 'var(--foreground)', ...aiTextStyle }}>{value}</span>;
  }
};

// --- Accept / Reject Buttons ---

function AcceptRejectButtons({ onAccept, onReject }: { onAccept: () => void; onReject: () => void }) {
  return (
    <div className="flex items-center gap-1 px-1">
      <button
        onClick={(e) => { e.stopPropagation(); onAccept(); }}
        className="size-7 rounded-full bg-[#7B3FE4] hover:bg-[#6232B8] active:bg-[#4E2894] flex items-center justify-center transition-colors"
        title="Accept changes"
      >
        <IconCheck className="text-white" />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onReject(); }}
        className="size-7 rounded-full bg-[var(--secondary)] hover:bg-[var(--border)] flex items-center justify-center transition-colors"
        title="Reject changes"
      >
        <IconX className="text-[var(--muted-foreground)]" />
      </button>
    </div>
  );
}

// --- Sparkle indicator next to row number ---
function SparkleIndicator() {
  return (
    <span className="text-[#7B3FE4] flex items-center justify-center">
      <IconSparkles />
    </span>
  );
}

// --- Kanban Card ---

function KanbanCard({
  row,
  columns,
  aiInfo,
  onAccept,
  onReject
}: {
  row: Row;
  columns: Column[];
  aiInfo?: AIRowInfo;
  onAccept: () => void;
  onReject: () => void;
}) {
  const primaryCol = columns.find(c => c.isPrimary);
  const tagCol = columns.find(c => c.type === 'tags');
  const numberCols = columns.filter(c => c.type === 'number').slice(0, 3);

  const isEditing = aiInfo?.state === 'ai-editing';
  const isReview = aiInfo?.state === 'ai-review';

  const tagValue = tagCol ? row[tagCol.id] : null;
  const tagStyle = tagValue ? (TAG_STYLES[tagValue] || { bg: '#f0f0f0', text: '#555' }) : null;

  // Clean visual: just lavender tint on AI cards
  const cardStyle: React.CSSProperties = {};
  if (isEditing || isReview) {
    cardStyle.backgroundColor = '#F0EEF6';
  }

  const titleChanged = aiInfo?.changedCells.has(primaryCol?.id || '');

  return (
    <div
      className={cn(
        "bg-white rounded-lg p-3 flex flex-col gap-2 transition-all",
        !isEditing && !isReview && "border border-[var(--border)]"
      )}
      style={cardStyle}
    >
      {/* Title */}
      <div className="flex items-start gap-2">
        {(isEditing || isReview) && <SparkleIndicator />}
        <span
          className="text-[14px] font-semibold font-[family-name:var(--font-noto)] leading-tight"
          style={
            isEditing && titleChanged ? { color: '#A78BDB', animation: 'ai-text-pulse 1.5s ease-in-out infinite' }
            : isReview && titleChanged ? { color: '#7B3FE4' }
            : undefined
          }
        >
          {primaryCol ? row[primaryCol.id] : row.id}
        </span>
      </div>

      {/* Key fields */}
      <div className="flex flex-col gap-1">
        {numberCols.map(col => {
          const changed = aiInfo?.changedCells.has(col.id);
          const valStyle: React.CSSProperties =
            isEditing && changed ? { color: '#A78BDB', animation: 'ai-text-pulse 1.5s ease-in-out infinite' }
            : isReview && changed ? { color: '#7B3FE4' }
            : {};
          return (
            <div key={col.id} className="flex items-center justify-between">
              <span className="text-[12px] text-[var(--muted-foreground)] font-[family-name:var(--font-noto)]">{col.label}</span>
              <span className="text-[13px] font-mono" style={valStyle}>
                {row[col.id]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Tag badge */}
      {tagValue && tagStyle && (
        <div className="flex">
          <div
            className="px-2 py-0.5 rounded text-[12px] font-[family-name:var(--font-noto)] inline-flex items-center"
            style={{
              backgroundColor: (isReview || isEditing) && aiInfo?.changedCells.has(tagCol!.id) ? '#F0EEF6' : tagStyle.bg,
              color: isReview && aiInfo?.changedCells.has(tagCol!.id) ? '#7B3FE4'
                : isEditing && aiInfo?.changedCells.has(tagCol!.id) ? '#A78BDB'
                : tagStyle.text,
              ...(isEditing && aiInfo?.changedCells.has(tagCol!.id) ? { animation: 'ai-text-pulse 1.5s ease-in-out infinite' } : {}),
            }}
          >
            {tagValue}
          </div>
        </div>
      )}

      {/* Accept/Reject for review state */}
      {isReview && (
        <div className="flex justify-end pt-1 border-t border-[#D4CBE5]">
          <AcceptRejectButtons onAccept={onAccept} onReject={onReject} />
        </div>
      )}
    </div>
  );
}

// --- Main Component ---

export function TableFormat({ selected, data, id }: { selected?: boolean; data?: any; id?: string }) {
  const [columns, setColumns] = useState<Column[]>(data?.columns || DEFAULT_COLUMNS);
  const [rows, setRows] = useState<Row[]>(data?.rows || DEFAULT_ROWS);
  const [editingCell, setEditingCell] = useState<{ rowId: string; colId: string } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // AI state per row
  const [aiRows, setAiRows] = useState<Record<string, AIRowInfo>>({});
  const [isSimulating, setIsSimulating] = useState(false);

  const handleAddRow = () => {
    const newRow: Row = { id: `r${Date.now()}` };
    columns.forEach(col => newRow[col.id] = null);
    setRows([...rows, newRow]);
  };

  const handleAddColumn = (type: ColumnType, label: string) => {
    const newColId = `c${Date.now()}`;
    const newCol: Column = { id: newColId, type, label, width: 150 };
    setColumns([...columns, newCol]);
  };

  const handleColumnResize = (colId: string, newWidth: number) => {
    setColumns(columns.map(col =>
      col.id === colId ? { ...col, width: newWidth } : col
    ));
  };

  const handleCellUpdate = (rowId: string, colId: string, value: any) => {
    setRows(rows.map(row => row.id === rowId ? { ...row, [colId]: value } : row));
  };

  const finishEditing = () => setEditingCell(null);

  // --- AI Simulation ---

  const simulateAIEdit = useCallback(() => {
    if (isSimulating) return;
    setIsSimulating(true);

    const editRowIds = Object.keys(AI_EDITS);
    let delay = 0;

    editRowIds.forEach((rowId, idx) => {
      const edits = AI_EDITS[rowId];
      const changedCells = new Set(Object.keys(edits));

      // Phase 1: Start editing (animated glow)
      // Capture original values from current rows snapshot
      const currentRow = rows.find(r => r.id === rowId);
      const originals: Record<string, any> = {};
      if (currentRow) {
        Object.keys(edits).forEach(colId => { originals[colId] = currentRow[colId]; });
      }

      setTimeout(() => {
        setAiRows(prev => ({
          ...prev,
          [rowId]: { state: 'ai-editing', originalValues: originals, changedCells }
        }));
      }, delay);

      // Phase 1b: Write values halfway through editing phase
      setTimeout(() => {
        setRows(prev => prev.map(r => {
          if (r.id !== rowId) return r;
          return { ...r, ...edits };
        }));
      }, delay + 1200);

      // Phase 2: Transition to review
      setTimeout(() => {
        setAiRows(prev => ({
          ...prev,
          [rowId]: { ...prev[rowId], state: 'ai-review' }
        }));

        // If this is the last row, simulation is done
        if (idx === editRowIds.length - 1) {
          setIsSimulating(false);
        }
      }, delay + 2500);

      delay += 2800;
    });
  }, [isSimulating, rows]);

  // Accept: clear AI state, keep new values
  const handleAccept = useCallback((rowId: string) => {
    setAiRows(prev => {
      const next = { ...prev };
      delete next[rowId];
      return next;
    });
  }, []);

  // Reject: revert to original values, clear AI state
  const handleReject = useCallback((rowId: string) => {
    const info = aiRows[rowId];
    if (info) {
      setRows(prev => prev.map(r => {
        if (r.id !== rowId) return r;
        return { ...r, ...info.originalValues };
      }));
    }
    setAiRows(prev => {
      const next = { ...prev };
      delete next[rowId];
      return next;
    });
  }, [aiRows]);

  // --- Kanban grouping (by tags column) ---
  const tagCol = columns.find(c => c.type === 'tags');
  const kanbanGroups = React.useMemo(() => {
    if (!tagCol) return {};
    const groups: Record<string, Row[]> = {};
    rows.forEach(row => {
      const tag = row[tagCol.id] || 'Untagged';
      if (!groups[tag]) groups[tag] = [];
      groups[tag].push(row);
    });
    return groups;
  }, [rows, tagCol]);

  // --- Render ---

  return (
    <BaseFormatWidget
      icon={<TableMenuIcon />}
      title="Table"
      selected={selected}
      id={id}
      className="w-auto h-auto inline-block"
    >
      <div className="bg-white border border-[#E0E2E8] rounded-[8px] select-none flex flex-col items-start isolate" style={{ padding: '8px 4px 4px', gap: 8, boxSizing: 'border-box' }}>
        {/* Toolbar */}
        <div className="flex gap-1 mb-2 px-1">
          <HeaderButton icon={<IconSync />} />
          <HeaderButton
            icon={<IconTable />}
            onClick={() => setViewMode('table')}
            active={viewMode === 'table'}
          />
          <HeaderButton
            icon={<IconKanban />}
            onClick={() => setViewMode('kanban')}
            active={viewMode === 'kanban'}
          />
          <HeaderButton icon={<IconFunnel />} />
          <HeaderButton icon={<IconArrowsDownUp />} />
          <HeaderButton icon={<IconRectanglesTwoLinesFour />} />
          <HeaderButton icon={<IconEyeOpenSlash />} />

          {/* Spacer */}
          <div className="flex-1" />

          {/* Simulate AI Edit button */}
          <div
            onClick={simulateAIEdit}
            className={cn(
              "h-[32px] px-3 rounded-[var(--radius-sm)] flex items-center gap-2 cursor-pointer transition-all font-[family-name:var(--font-noto)] text-[13px] font-semibold",
              isSimulating
                ? "bg-[#F0EEF6] text-[#A78BDB] cursor-wait"
                : "bg-[#7B3FE4] text-white hover:bg-[#6232B8] active:bg-[#4E2894]"
            )}
          >
            <IconSparkles className={cn(isSimulating && "ai-text-thinking")} />
            <span>{isSimulating ? 'AI editing…' : 'Simulate AI Edit'}</span>
          </div>
        </div>

        {/* View: Table or Kanban */}
        {viewMode === 'table' ? (
          /* ===== TABLE VIEW ===== */
          <div className="bg-[var(--border)] rounded-[var(--radius-md)] flex flex-col gap-[1px] p-[1px] overflow-hidden">

            {/* Header Row */}
            <div className="flex gap-[1px]">
              {columns.map(col => (
                <HeaderCell
                  key={col.id}
                  column={col}
                  onResize={(newWidth) => handleColumnResize(col.id, newWidth)}
                />
              ))}
              {/* Action column header for accept/reject */}
              <div className="w-[80px] bg-[var(--background)] h-[44px]" />
              {/* Add Column Button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="w-[44px] bg-[var(--background)] flex items-center justify-center hover:bg-[var(--secondary)] cursor-pointer transition-colors">
                    <IconPlus className="size-4 text-[var(--muted-foreground)]" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[200px] max-h-[400px] overflow-y-auto">
                  <DropdownMenuLabel>Miro fields</DropdownMenuLabel>
                  {FIELD_TYPES.filter(f => f.group === 'Miro').map(field => (
                    <DropdownMenuItem key={field.type} onClick={() => handleAddColumn(field.type, field.label)}>
                      <field.icon className="mr-2 size-4" />
                      {field.label}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Custom fields</DropdownMenuLabel>
                  {FIELD_TYPES.filter(f => f.group === 'Custom').map(field => (
                    <DropdownMenuItem key={field.type} onClick={() => handleAddColumn(field.type, field.label)}>
                      <field.icon className="mr-2 size-4" />
                      {field.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Rows */}
            {rows.map((row, index) => {
              const aiInfo = aiRows[row.id];
              const isEditing = aiInfo?.state === 'ai-editing';
              const isReview = aiInfo?.state === 'ai-review';
              const hasAI = isEditing || isReview;

              return (
                <div
                  key={row.id}
                  className="flex gap-[1px] relative transition-all"
                >
                  {columns.map((col) => {
                    const isPrimary = col.isPrimary;
                    const cellChanged = aiInfo?.changedCells.has(col.id) || false;

                    // Clean visual: just lavender tint on AI rows, nothing else on the cell container
                    const cellStyle: React.CSSProperties = {
                      width: col.width,
                      minWidth: col.width,
                      backgroundColor: hasAI ? '#F0EEF6' : 'var(--background)',
                    };

                    return (
                      <div
                        key={col.id}
                        className={cn(
                          "min-h-[44px] flex items-center px-2 py-1 overflow-hidden transition-colors",
                          isPrimary ? "flex" : "",
                        )}
                        style={cellStyle}
                        onDoubleClick={() => !hasAI && setEditingCell({ rowId: row.id, colId: col.id })}
                      >
                        {isPrimary ? (
                          <>
                             <div className="w-[44px] flex items-center justify-center text-[var(--muted-foreground)] text-xs shrink-0 -ml-2 mr-2 border-r border-transparent self-stretch">
                                {hasAI ? <SparkleIndicator /> : (
                                  <span className="opacity-50 group-hover:opacity-100">{index + 1}</span>
                                )}
                             </div>
                             <div className="flex-1 overflow-hidden">
                                <CellContent
                                  value={row[col.id]}
                                  type={col.type}
                                  isEditing={editingCell?.rowId === row.id && editingCell?.colId === col.id}
                                  onChange={(val) => handleCellUpdate(row.id, col.id, val)}
                                  onBlur={finishEditing}
                                  aiThinking={isEditing && cellChanged}
                                  aiChanged={isReview && cellChanged}
                                />
                             </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center">
                            <CellContent
                               value={row[col.id]}
                               type={col.type}
                               isEditing={editingCell?.rowId === row.id && editingCell?.colId === col.id}
                               onChange={(val) => handleCellUpdate(row.id, col.id, val)}
                               onBlur={finishEditing}
                               aiThinking={isEditing && cellChanged}
                               aiChanged={isReview && cellChanged}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Accept/Reject column */}
                  <div
                    className="w-[80px] flex items-center justify-center"
                    style={{ backgroundColor: hasAI ? '#F0EEF6' : 'var(--background)' }}
                  >
                    {isReview && (
                      <AcceptRejectButtons
                        onAccept={() => handleAccept(row.id)}
                        onReject={() => handleReject(row.id)}
                      />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Add Row Footer */}
            <div
              onClick={handleAddRow}
              className="h-[44px] bg-[var(--background)] flex items-center px-[14px] cursor-pointer hover:bg-[var(--secondary)] transition-colors"
            >
               <IconPlus className="size-4 text-[var(--muted-foreground)]" />
               <span className="ml-2 text-xs text-[var(--muted-foreground)] font-[family-name:var(--font-noto)]">Add row</span>
            </div>
          </div>
        ) : (
          /* ===== KANBAN VIEW ===== */
          <div className="flex gap-3 p-2 overflow-x-auto min-w-[600px]">
            {Object.entries(kanbanGroups).map(([groupName, groupRows]) => {
              const tagStyle = TAG_STYLES[groupName] || { bg: '#f0f0f0', text: '#555' };
              return (
                <div key={groupName} className="flex flex-col gap-2 min-w-[220px] max-w-[260px]">
                  {/* Column header */}
                  <div className="flex items-center gap-2 px-1 pb-1">
                    <div
                      className="px-2 py-0.5 rounded text-[12px] font-semibold font-[family-name:var(--font-noto)]"
                      style={{ backgroundColor: tagStyle.bg, color: tagStyle.text }}
                    >
                      {groupName}
                    </div>
                    <span className="text-[12px] text-[var(--muted-foreground)]">{groupRows.length}</span>
                  </div>

                  {/* Cards */}
                  {groupRows.map(row => (
                    <KanbanCard
                      key={row.id}
                      row={row}
                      columns={columns}
                      aiInfo={aiRows[row.id]}
                      onAccept={() => handleAccept(row.id)}
                      onReject={() => handleReject(row.id)}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BaseFormatWidget>
  );
}
