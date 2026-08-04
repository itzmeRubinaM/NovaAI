import { useState, useId } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export default function Tabs({ tabs, defaultTab, onChange, className }) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const layoutId = useId();

  function handleSelect(tabId) {
    setActiveTab(tabId);
    onChange?.(tabId);
  }

  const activeContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <div className={className}>
      <div role="tablist" className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.04] w-fit max-w-full overflow-x-auto no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => handleSelect(tab.id)}
            className={cn(
              'relative px-4 py-2 text-sm font-medium rounded-xl transition-colors whitespace-nowrap flex items-center gap-2',
              activeTab === tab.id ? 'text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId={`tab-pill-${layoutId}`}
                className="absolute inset-0 gradient-primary rounded-xl -z-10"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            {tab.icon && <tab.icon className="w-4 h-4" />}
            {tab.label}
          </button>
        ))}
      </div>
      {activeContent && <div className="mt-5">{activeContent}</div>}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.elementType,
      content: PropTypes.node,
    })
  ).isRequired,
  defaultTab: PropTypes.string,
  onChange: PropTypes.func,
  className: PropTypes.string,
};
