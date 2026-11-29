'use client';

import React, { useState } from 'react';
import type { DrawingPin, UnifiedFieldPackage } from '@/types/fieldPackage';

export default function DrawingWorkspacePage() {
  const [uiMode, setUiMode] = useState<'auto' | 'mobile' | 'desktop'>('auto');
  const [siteName, setSiteName] = useState('🏗️ ○○新築工事 1F平面図');
  const [pins, setPins] = useState<DrawingPin[]>([
    { pin_id: 'pin_1', x_ratio: 0.3, y_ratio: 0.35, status: 'unprocessed', pin_number: '①', comment: 'EV開口部 仮設手すり確認' },
    { pin_id: 'pin_2', x_ratio: 0.65, y_ratio: 0.55, status: 'done', pin_number: '②', comment: '梁貫通スリーブ位置照合済' },
  ]);
  const [selectedPinId, setSelectedPinId] = useState<string>('pin_1');
  const [activeTool, setActiveTool] = useState<string>('select');

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool !== 'pin') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x_ratio = Number(((e.clientX - rect.left) / rect.width).toFixed(4));
    const y_ratio = Number(((e.clientY - rect.top) / rect.height).toFixed(4));
    const nextNum = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'][pins.length] || `(${pins.length + 1})`;
    const newPin: DrawingPin = {
      pin_id: `pin_${Date.now()}`,
      x_ratio,
      y_ratio,
      status: 'unprocessed',
      pin_number: nextNum,
      comment: '新規指示ポイント',
    };
    setPins([...pins, newPin]);
    setSelectedPinId(newPin.pin_id);
    setActiveTool('select');
  };

  const handleExportSampleJson = () => {
    const pkg: UnifiedFieldPackage = {
      schema_version: '1.0.0',
      package_type: 'field_record_bundle',
      exported_at: new Date().toISOString(),
      source_app: 'drawing_ledger',
      space: { site_key: 'site_demo_01', site_name: siteName, category: 'site' },
      records: [
        {
          record_id: `rec_${Date.now()}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by_app: 'drawing_ledger',
          core: { title: siteName, content: '図面メモ仮画面からの互換出力テスト', tags: ['図面メモ'] },
          media: [],
          extensions: {
            drawing_ledger: { drawing_id: 'dwg_01', page_index: 0, pins },
          },
        },
      ],
    };
    const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `workspace_studio_v1_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="h-dvh w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* トップヘッダー */}
      <header className="h-12 bg-slate-900 border-b border-slate-800 px-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded bg-sky-600 text-white font-black text-xs">WS</span>
          <input
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="bg-transparent font-bold text-sm text-white outline-none truncate max-w-[180px] sm:max-w-xs"
          />
          <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
            v1.0 仮画面（Cloudflare / VPS対応）
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold">
          <button
            onClick={() => setUiMode(uiMode === 'mobile' ? 'desktop' : 'mobile')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 cursor-pointer"
          >
            {uiMode === 'mobile' ? '💻 PC表示' : '📱 スマホ表示'}
          </button>
          <button
            onClick={handleExportSampleJson}
            className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
          >
            📦 互換JSON
          </button>
        </div>
      </header>

      {/* メイン領域 */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* PC/タブレット用 左スリムツールバー */}
        <aside className={`${uiMode === 'mobile' ? 'hidden' : 'hidden md:flex'} w-14 bg-slate-900 border-r border-slate-800 flex-col items-center py-3 gap-2 shrink-0`}>
          {[
            { id: 'select', icon: '👆', label: '選択' },
            { id: 'pin', icon: '📍', label: 'ピン' },
            { id: 'pen', icon: '✏️', label: '手描き' },
            { id: 'cloud', icon: '☁️', label: '雲マーク' },
            { id: 'text', icon: 'T', label: '文字' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id)}
              className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center text-xs font-bold cursor-pointer ${
                activeTool === t.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title={t.label}
            >
              <span>{t.icon}</span>
            </button>
          ))}
        </aside>

        {/* 中央 図面キャンバス */}
        <main className="flex-1 bg-slate-800/80 p-3 sm:p-6 flex items-center justify-center overflow-auto relative">
          <div
            onClick={handleCanvasClick}
            className="relative w-full max-w-3xl aspect-[4/3] bg-white rounded-lg shadow-2xl border-2 border-slate-600 overflow-hidden cursor-crosshair"
          >
            {/* サンプル建築平面図SVG */}
            <svg viewBox="0 0 800 600" className="w-full h-full pointer-events-none">
              <rect x="40" y="40" width="720" height="520" fill="#ffffff" stroke="#334155" strokeWidth="4" />
              <line x1="260" y1="20" x2="260" y2="580" stroke="#94a3b8" strokeDasharray="6,4" />
              <line x1="540" y1="20" x2="540" y2="580" stroke="#94a3b8" strokeDasharray="6,4" />
              <line x1="20" y1="300" x2="780" y2="300" stroke="#94a3b8" strokeDasharray="6,4" />
              <rect x="180" y="160" width="120" height="90" fill="#f1f5f9" stroke="#475569" strokeWidth="2" />
              <text x="240" y="210" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#475569">EV開口</text>
            </svg>

            {/* 相対座標ピン表示 */}
            {pins.map((p) => (
              <button
                key={p.pin_id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPinId(p.pin_id);
                }}
                style={{ left: `${p.x_ratio * 100}%`, top: `${p.y_ratio * 100}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-xs font-black text-white shadow-lg border-2 border-white cursor-pointer ${
                  p.status === 'done' ? 'bg-emerald-600' : 'bg-rose-600'
                } ${selectedPinId === p.pin_id ? 'ring-4 ring-sky-400 scale-110' : ''}`}
              >
                📍{p.pin_number}
              </button>
            ))}
          </div>
        </main>

        {/* PC/タブレット用 右管理パネル */}
        <aside className={`${uiMode === 'mobile' ? 'hidden' : 'hidden lg:flex'} w-80 bg-slate-900 border-l border-slate-800 p-3 flex-col gap-3 shrink-0`}>
          <div className="font-extrabold text-xs text-amber-300 border-b border-slate-800 pb-2">
            📋 管理ピン連動リスト（{pins.length}件）
          </div>
          <div className="flex-1 overflow-y-auto space-y-2">
            {pins.map((p) => (
              <div
                key={p.pin_id}
                onClick={() => setSelectedPinId(p.pin_id)}
                className={`p-2.5 rounded-xl border text-xs space-y-1.5 cursor-pointer ${
                  selectedPinId === p.pin_id ? 'bg-sky-950/60 border-sky-500' : 'bg-slate-800/80 border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>📍 ピン {p.pin_number}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ({Math.round(p.x_ratio * 100)}%, {Math.round(p.y_ratio * 100)}%)
                  </span>
                </div>
                <input
                  value={p.comment}
                  onChange={(e) =>
                    setPins(pins.map((item) => (item.pin_id === p.pin_id ? { ...item, comment: e.target.value } : item)))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white outline-none"
                />
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* スマホ簡易版 下部1行7アイコンバー */}
      <footer className={`${uiMode === 'desktop' ? 'hidden' : 'md:hidden'} h-16 bg-slate-900 border-t border-slate-800 px-1 grid grid-cols-7 gap-1 items-center shrink-0`}>
        {[
          { id: 'photo', icon: '📷' },
          { id: 'pen', icon: '✏️' },
          { id: 'cloud', icon: '☁️' },
          { id: 'text', icon: 'T' },
          { id: 'pin', icon: '📍' },
          { id: 'table', icon: '📋' },
          { id: 'send', icon: '🚀' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTool(item.id)}
            className={`h-12 rounded-xl flex items-center justify-center text-lg font-black ${
              activeTool === item.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-200'
            }`}
          >
            {item.icon}
          </button>
        ))}
      </footer>
    </div>
  );
}