import React from 'react';
import { View } from './types';
import HostedIcon, { BenchlineIconName } from './HostedIcon';

interface Props {
  currentView: View;
  onViewChange: (view: View) => void;
  onSettings: () => void;
  onAddTask: () => void;
  onAddNote?: () => void;
  onTogglePeopleHub?: () => void;
  onToggleAIAssistant?: () => void;
}

const navItems = [
  { id: View.HOME, label: 'Overview', symbol: 'home' },
  { id: View.TASKS, label: 'Tasks', symbol: 'tasks' },
  { id: View.GANTT, label: 'Timeline', symbol: 'timeline' },
  { id: View.CALENDAR, label: 'Calendar', symbol: 'calendar' },
];

export default function HostedSidebar({ currentView, onViewChange, onSettings, onAddTask }: Props) {
  return (
    <nav
      className="benchline-sidebar flex h-full shrink-0 flex-col gap-2 border-r border-[#e5e8ee] bg-white dark:border-gray-800 dark:bg-gray-900"
      aria-label="Benchline navigation"
    >
      <div className="space-y-1">
        {navItems.map((item) => {
          const active =
            currentView === item.id || (item.id === View.TASKS && currentView === View.KANBAN);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={
                'rounded-lg transition-colors ' +
                (active
                  ? 'bg-[#edf1ff] text-[#3352df] dark:bg-blue-950/40 dark:text-blue-300'
                  : 'text-[#5c6570] hover:bg-[#f5f6f8] hover:text-[#252b37] dark:text-gray-300 dark:hover:bg-gray-800')
              }
            >
              <HostedIcon name={item.symbol as BenchlineIconName} />
              <span className="benchline-sidebar-label" aria-hidden="true">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-auto space-y-1 border-t border-[#edf0f3] pt-2 dark:border-gray-800">
        <button
          type="button"
          onClick={onAddTask}
          aria-label="New task"
          className="rounded-lg bg-[#4262ff] text-white hover:bg-[#304bdc]"
        >
          <HostedIcon name="plus" />
          <span className="benchline-sidebar-label" aria-hidden="true">
            New task
          </span>
        </button>
        <button
          type="button"
          onClick={onSettings}
          aria-label="Settings"
          className="rounded-lg text-[#657082] hover:bg-[#f5f6f8] dark:text-gray-400 dark:hover:bg-gray-800"
        >
          <HostedIcon name="settings" />
          <span className="benchline-sidebar-label" aria-hidden="true">
            Settings
          </span>
        </button>
      </div>
    </nav>
  );
}
