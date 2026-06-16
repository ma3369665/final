import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, Filter, ChevronDown, ChevronUp, MoreHorizontal, 
  CheckCircle2, Circle, AlertCircle, Clock, CalendarDays,
  Users, Sparkles, Building2, BookOpen, LayoutGrid, List
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

export default function GrowthHubTable({ title, data, columns, icon: Icon, defaultSort = 'id', onRowClick, supportKanban = false, supportGrid = false }) {
  const { environment } = useStudyStore();
  const isDark = environment.isDarkMode;

  const [sortConfig, setSortConfig] = useState({ key: defaultSort, direction: 'asc' });
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState(supportGrid ? 'grid' : 'table'); // 'table' | 'kanban' | 'grid'

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (searchQuery) {
      sortableItems = sortableItems.filter(item => 
        Object.values(item).some(val => 
          String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig, searchQuery]);

  const renderCell = (item, col) => {
    const value = item[col.key];

    // Specialized Renderers
    if (col.type === 'status') {
      const getStatusColor = (status) => {
        if (status === 'completed') return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
        if (status === 'submitted') return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
        if (status === 'overdue') return 'text-red-500 bg-red-500/10 border-red-500/20';
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      };
      return (
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${getStatusColor(value)}`}>
          {value}
        </span>
      );
    }

    if (col.type === 'priority') {
      return (
        <div className="flex items-center gap-1.5">
          {value === 'Urgent' ? <AlertCircle size={14} className="text-red-500" /> : 
           value === 'High' ? <Clock size={14} className="text-amber-500" /> : 
           <Circle size={14} className="text-slate-400" />}
          <span className="text-sm font-medium">{value}</span>
        </div>
      );
    }

    if (col.type === 'date') {
      return (
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <CalendarDays size={14} />
          {new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </div>
      );
    }

    if (col.type === 'xp') {
      return (
        <div className="flex items-center gap-1 text-emerald-500 font-bold text-sm">
          <Sparkles size={14} />
          +{value}
        </div>
      );
    }

    if (col.type === 'badge') {
      return (
        <span className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${
          isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'
        }`}>
          {value}
        </span>
      );
    }

    // Default String/Number
    return <span className="text-sm font-medium truncate">{value}</span>;
  };

  return (
    <div className={`w-full flex flex-col rounded-2xl border shadow-sm overflow-hidden transition-colors ${
      isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'
    }`}>
      
      {/* Table Toolbar */}
      <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
        <div className="flex items-center gap-3">
          {Icon && (
            <div className={`p-2 rounded-lg ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
              <Icon size={18} />
            </div>
          )}
          <h2 className="text-lg font-bold">{title}</h2>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isDark ? 'bg-white/10 text-white/50' : 'bg-slate-100 text-slate-500'}`}>
            {data.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {(supportKanban || supportGrid) && (
            <div className={`flex items-center p-0.5 rounded-lg border mr-2 ${isDark ? 'border-white/10 bg-black/30' : 'border-slate-200 bg-slate-100'}`}>
              <button 
                onClick={() => setView('table')}
                className={`p-1 rounded-md transition-all ${view === 'table' ? (isDark ? 'bg-slate-800 text-white shadow' : 'bg-white text-slate-900 shadow-sm') : 'opacity-50 hover:opacity-100'}`}
                title="Table View"
              >
                <List size={16} />
              </button>
              {supportKanban && (
                <button 
                  onClick={() => setView('kanban')}
                  className={`p-1 rounded-md transition-all ${view === 'kanban' ? (isDark ? 'bg-slate-800 text-white shadow' : 'bg-white text-slate-900 shadow-sm') : 'opacity-50 hover:opacity-100'}`}
                  title="Kanban View"
                >
                  <LayoutGrid size={16} />
                </button>
              )}
              {supportGrid && (
                <button 
                  onClick={() => setView('grid')}
                  className={`p-1 rounded-md transition-all ${view === 'grid' ? (isDark ? 'bg-slate-800 text-white shadow' : 'bg-white text-slate-900 shadow-sm') : 'opacity-50 hover:opacity-100'}`}
                  title="Grid View"
                >
                  <LayoutGrid size={16} />
                </button>
              )}
            </div>
          )}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`pl-9 pr-4 py-1.5 rounded-lg text-sm border outline-none transition-colors w-64 ${
                isDark 
                  ? 'bg-black/50 border-white/10 focus:border-emerald-500/50' 
                  : 'bg-slate-50 border-slate-200 focus:border-emerald-400'
              }`}
            />
          </div>
          <button className={`p-1.5 rounded-lg border transition-colors ${
            isDark ? 'border-white/10 hover:bg-white/10' : 'border-slate-200 hover:bg-slate-50'
          }`}>
            <Filter size={16} className="opacity-70" />
          </button>
        </div>
      </div>

      {/* Data Container */}
      {view === 'grid' ? (
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedData.map(item => (
            <motion.div
              key={item.id}
              layoutId={item.id}
              onClick={() => onRowClick && onRowClick(item)}
              className={`flex flex-col rounded-2xl overflow-hidden border cursor-pointer hover:shadow-xl transition-all ${
                isDark ? 'bg-slate-800 border-white/10 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-400'
              }`}
            >
              <div className={`h-32 w-full flex items-center justify-center ${isDark ? 'bg-black/40' : 'bg-slate-100'}`}>
                {item.coverImage ? (
                   <img src={item.coverImage} className="w-full h-full object-cover" alt="Cover" />
                ) : (
                   <Building2 size={32} className="opacity-20" />
                )}
              </div>
              <div className="p-4 flex flex-col gap-2">
                <h4 className="font-bold text-lg truncate">{item.name || item.title}</h4>
                <div className="flex items-center justify-between mt-2">
                   {columns.filter(c => c.key === 'role').map(col => (
                     <div key={col.key}>{renderCell(item, col)}</div>
                   ))}
                   <div className="flex items-center gap-1 text-xs opacity-50 font-bold">
                     <Users size={12} /> {item.members || 0} members
                   </div>
                </div>
              </div>
            </motion.div>
          ))}
          {sortedData.length === 0 && (
             <div className="col-span-full py-12 text-center opacity-50 font-medium">No data found.</div>
          )}
        </div>
      ) : view === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={isDark ? 'bg-black/20 border-b border-white/10' : 'bg-slate-50 border-b border-slate-200'}>
                {columns.map(col => (
                  <th 
                    key={col.key} 
                    onClick={() => col.sortable !== false && handleSort(col.key)}
                    className={`px-6 py-3 text-xs font-bold tracking-wider uppercase opacity-70 ${col.sortable !== false ? 'cursor-pointer hover:opacity-100' : ''}`}
                  >
                    <div className="flex items-center gap-1.5">
                      {col.label}
                      {sortConfig.key === col.key && (
                        sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                      )}
                    </div>
                  </th>
                ))}
                <th className="px-6 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {sortedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-12 text-center opacity-50 text-sm font-medium">
                    No data found matching your criteria.
                  </td>
                </tr>
              ) : (
                sortedData.map((row, i) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    key={row.id} 
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`group border-b last:border-0 transition-colors cursor-pointer ${
                      isDark ? 'border-white/5 hover:bg-white/5' : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    {columns.map(col => (
                      <td key={col.key} className="px-6 py-3.5 align-middle">
                        {renderCell(row, col)}
                      </td>
                    ))}
                    <td className="px-6 py-3.5 align-middle text-right opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 rounded hover:bg-white/10">
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6 flex gap-6 overflow-x-auto items-start min-h-[400px]">
          {['pending', 'submitted', 'completed', 'overdue'].map(statusGroup => {
            const groupData = sortedData.filter(d => d.status === statusGroup);
            return (
              <div key={statusGroup} className={`flex-1 min-w-[280px] flex flex-col rounded-xl p-4 border ${isDark ? 'bg-black/20 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex justify-between items-center">
                  <span className={`px-2 py-0.5 rounded-full ${
                    statusGroup === 'completed' ? 'bg-emerald-500/20 text-emerald-500' :
                    statusGroup === 'submitted' ? 'bg-blue-500/20 text-blue-500' :
                    statusGroup === 'overdue' ? 'bg-red-500/20 text-red-500' : 'bg-amber-500/20 text-amber-500'
                  }`}>
                    {statusGroup}
                  </span>
                  <span className="opacity-50">{groupData.length}</span>
                </h3>
                <div className="flex flex-col gap-3">
                  {groupData.map(item => (
                    <motion.div 
                      key={item.id}
                      layoutId={item.id}
                      onClick={() => onRowClick && onRowClick(item)}
                      className={`p-4 rounded-xl border cursor-pointer hover:shadow-lg transition-all ${
                        isDark ? 'bg-slate-800 border-white/10 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      <h4 className="font-bold text-sm mb-2">{item.title}</h4>
                      <div className="flex items-center justify-between mt-4">
                         {columns.filter(c => c.type === 'priority').map(col => (
                           <div key={col.key}>{renderCell(item, col)}</div>
                         ))}
                         {columns.filter(c => c.type === 'xp').map(col => (
                           <div key={col.key}>{renderCell(item, col)}</div>
                         ))}
                      </div>
                    </motion.div>
                  ))}
                  {groupData.length === 0 && (
                    <div className="py-8 text-center text-xs opacity-40 border-2 border-dashed rounded-xl border-inherit">
                      No assignments
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
