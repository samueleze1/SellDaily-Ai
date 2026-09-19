import React from 'react';
import {
  X,
  Bell,
  AlertTriangle,
  Receipt,
  Users,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { BusinessNotification } from '../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: BusinessNotification[];
  onMarkAsRead: (id: string) => void;
  onNavigateToTab: (actionUrl?: string) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onNavigateToTab,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Business Notifications</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
              <p>You have no unread notifications.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  onMarkAsRead(n.id);
                  if (n.actionUrl) onNavigateToTab(n.actionUrl);
                }}
                className={`p-4 rounded-xl cursor-pointer transition flex items-start gap-3 ${
                  n.read ? 'hover:bg-slate-50 opacity-75' : 'bg-emerald-50/40 hover:bg-emerald-50'
                }`}
              >
                <div className="mt-0.5">
                  {n.type === 'low_stock' && <AlertTriangle className="h-4 w-4 text-rose-500" />}
                  {n.type === 'follow_up' && <Users className="h-4 w-4 text-amber-500" />}
                  {n.type === 'new_sale' && <Receipt className="h-4 w-4 text-emerald-600" />}
                  {n.type === 'system' && <Bell className="h-4 w-4 text-indigo-500" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-bold text-slate-900 text-xs truncate">{n.title}</p>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                </div>

                <ChevronRight className="h-4 w-4 text-slate-300 shrink-0 self-center" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
