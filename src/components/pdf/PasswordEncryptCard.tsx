'use client';

import React, { useState } from 'react';
import { ShieldAlert, KeyRound, Eye, EyeOff, Lock } from 'lucide-react';
import { ExportSettings } from '@/types/pdf';

interface PasswordEncryptCardProps {
  settings: ExportSettings;
  onChangeSettings: (settings: ExportSettings) => void;
}

export const PasswordEncryptCard: React.FC<PasswordEncryptCardProps> = ({
  settings,
  onChangeSettings,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleToggleEnable = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChangeSettings({
      ...settings,
      enableEncryption: e.target.checked,
    });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChangeSettings({
      ...settings,
      userPassword: e.target.value,
    });
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-4 border border-slate-800 light:border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.enableEncryption}
            onChange={handleToggleEnable}
            className="w-4 h-4 rounded border-slate-700 text-amber-500 focus:ring-amber-500 bg-slate-900"
          />
          <div className="flex items-center gap-1.5 text-xs font-bold text-white light:text-slate-900">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Encrypt Output PDF with Password</span>
          </div>
        </label>

        <span className="text-[11px] text-slate-400 light:text-slate-500 hidden sm:inline">
          Protect exported PDF with password
        </span>
      </div>

      {settings.enableEncryption && (
        <div className="pt-2 animate-in fade-in duration-200 space-y-2">
          <div className="relative">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={settings.userPassword || ''}
              onChange={handlePasswordChange}
              placeholder="Set a password for the exported PDF..."
              className="w-full bg-slate-900/80 light:bg-white text-white light:text-slate-900 text-xs pl-10 pr-10 py-2 rounded-xl border border-slate-700 light:border-slate-300 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-mono"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Requires this password to open or view the exported PDF.</span>
          </div>
        </div>
      )}
    </div>
  );
};
