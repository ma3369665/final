import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

export const CommandList = forwardRef((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index) => {
    const item = props.items[index];
    if (item) {
      props.command(item);
    }
  };

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length);
  };

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length);
  };

  const enterHandler = () => {
    selectItem(selectedIndex);
  };

  useEffect(() => {
    setSelectedIndex(0);
  }, [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        upHandler();
        return true;
      }
      if (event.key === 'ArrowDown') {
        downHandler();
        return true;
      }
      if (event.key === 'Enter') {
        enterHandler();
        return true;
      }
      return false;
    },
  }));

  if (!props.items || props.items.length === 0) return null;

  // Category grouping
  const aiItems = props.items.filter(i => i.title.toLowerCase().includes('ai') || i.title.toLowerCase() === 'ask ai');
  const formatItems = props.items.filter(i => ['Heading 1', 'Heading 2', 'Heading 3', 'Bullet List', 'Numbered List', 'Task List', 'Quote', 'Callout', 'Code Block', 'Divider'].includes(i.title));
  const mediaItems = props.items.filter(i => ['Image', 'Table'].includes(i.title));
  
  // If search is filtering, just show flat list
  const isFiltered = props.items.length < 8;

  const renderItem = (item) => {
    const globalIndex = props.items.indexOf(item);
    return (
      <button
        key={item.title}
        onClick={() => selectItem(globalIndex)}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-[13px] w-full text-left ${
          globalIndex === selectedIndex
            ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20'
            : 'text-slate-300 hover:bg-white/5 hover:text-white'
        }`}
      >
        {item.icon && <span className="opacity-80 shrink-0">{item.icon}</span>}
        <span className="font-medium">{item.title}</span>
      </button>
    );
  };

  const renderCategory = (label, items) => {
    if (items.length === 0) return null;
    return (
      <div key={label}>
        <div className="px-3 pt-2 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</div>
        {items.map(renderItem)}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-0.5 p-1.5 bg-slate-900 border border-white/10 shadow-2xl rounded-xl overflow-hidden backdrop-blur-xl min-w-[220px] max-h-[340px] overflow-y-auto scrollbar-hide">
      {isFiltered ? (
        props.items.map(renderItem)
      ) : (
        <>
          {renderCategory('AI', aiItems)}
          {renderCategory('Formatting', formatItems)}
          {renderCategory('Media', mediaItems)}
        </>
      )}
    </div>
  );
});
