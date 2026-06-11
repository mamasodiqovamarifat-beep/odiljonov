import React, { useState } from "react";
import { UNITY_PROJECT_STRUCTURE, UNITY_CSHARP_COMMITTED_FILES } from "../data/unityCode";
import { FolderGit, FileCode, Check, Copy, Terminal, Compass, Layers, Zap } from "lucide-react";

export default function UnityDeveloperHub() {
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const activeFile = UNITY_CSHARP_COMMITTED_FILES[selectedFileIndex];

  const handleCopyCode = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/85">
      
      {/* Upper overview intro */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Terminal size={22} className="text-indigo-400" />
          Unity 3D "Turbo Legends" Developer Hub
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1 leading-relaxed">
          Ushbu bo'limda Unity Editor uchun yozilgan professional, to'liq ishlaydigan C# skriptlarini ko'rishingiz, nusxalab olishingiz va loyihangizga import qilishingiz mumkin. Skriptlar optimal Unity fizikasi (WheelColliders), Raycast datchiklari va Event-driven (action) asoslangan arxitekturada tuzilgan.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: File structure & script listings (Col span 4) */}
        <div className="xl:col-span-4 space-y-4">
          {/* 1. Unity folder layout box */}
          <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 text-[10.5px] text-slate-300 font-mono leading-tight">
            <div className="flex items-center gap-1.5 text-indigo-400 font-bold uppercase tracking-wider mb-2.5 text-[11px] pb-1 border-b border-slate-800">
              <FolderGit size={14} /> Loyiha Fayllar Tizimi
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap">{UNITY_PROJECT_STRUCTURE}</pre>
          </div>

          {/* 2. C# Classes Selector */}
          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mb-3 font-semibold">C# Skriptlar ro'yxati</span>
            <div className="space-y-1.5 font-mono text-xs">
              {UNITY_CSHARP_COMMITTED_FILES.map((file, idx) => (
                <button
                  key={file.name}
                  onClick={() => {
                    setSelectedFileIndex(idx);
                    setCopied(false);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition flex items-center justify-between ${selectedFileIndex === idx ? "bg-indigo-600/15 border-indigo-500/50 text-indigo-300 font-bold" : "bg-slate-900/40 border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"}`}
                  id={`btn_source_code_${idx}`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <FileCode size={14} className={selectedFileIndex === idx ? "text-indigo-400" : "text-slate-500"} />
                    {file.name}
                  </span>
                  <span className="text-[9px] text-slate-600">C#</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Code View and Detailed Explanations (Col span 8) */}
        <div className="xl:col-span-8 flex flex-col space-y-4">
          
          {/* Decriptive Script Card */}
          {activeFile && (
            <div className="bg-slate-950/90 rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-800/80 mb-3">
                  <div>
                    <span className="text-[10px] text-indigo-400 font-mono font-bold tracking-widest">{activeFile.path}</span>
                    <h3 className="text-lg font-bold text-white font-sans mt-0.5">{activeFile.name}</h3>
                  </div>
                  <button 
                    onClick={handleCopyCode}
                    className="flex justify-center items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-lg transition text-xs font-mono font-medium cursor-pointer"
                    id="btn_copy_code"
                  >
                    {copied ? (
                      <>
                        <Check size={13} className="text-emerald-400 animate-scale" />
                        <span className="text-emerald-400 font-semibold text-[10.5px]">Nusxalandi!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span className="text-[10.5px]">Nusxa olish</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-400 font-mono leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <span className="font-bold text-slate-300 block mb-1">Skript vazifasi:</span>
                  {activeFile.description}
                </p>
              </div>

              {/* Syntax layout container */}
              <div className="mt-4 border border-slate-800 rounded-xl overflow-hidden shadow-2xl relative">
                <div className="bg-slate-900/80 px-4 py-2 border-b border-slate-800/60 flex justify-between items-center">
                  <span className="text-[10.5px] text-slate-500 font-mono flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" /> C# Script file
                  </span>
                  <span className="text-[9.5px] text-indigo-400 uppercase font-mono font-semibold">production-ready</span>
                </div>
                
                <div className="max-h-[420px] overflow-y-auto bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-indigo-200/90 whitespace-pre">
                  {activeFile.code}
                </div>
              </div>
            </div>
          )}

          {/* Integration manual guide (Beautiful accordion step layout) */}
          <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-800">
            <h4 className="text-sm font-extrabold text-white font-sans uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Compass size={16} className="text-sky-400" />
              Unity 3D Integratsiya va Ssenariy Qo'llanmasi
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
                <span className="font-bold text-indigo-400 block mb-1">1. G'ildiraklar Fizikasi</span>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  Mashina prefabingizda <span className="text-slate-300">Rigidbody</span> og'irligini <span className="text-slate-200">1500kg</span> qiling. Oldi va orqa o'qlarga <span className="text-slate-300">Wheel Collider</span> komponentlarini qo'shing.
                </p>
              </div>
              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
                <span className="font-bold text-sky-400 block mb-1">2. Drift & Shina Tutuni</span>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  G'ildirak izlarini <span className="text-slate-300">TrailRenderer</span> bilan chizing. Drift smoke uchun <span className="text-slate-200">ParticleSystem</span> yaratib, uni <span className="text-slate-300">CarController</span> dagi slotlarga bog'lang.
                </p>
              </div>
              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg">
                <span className="font-bold text-emerald-400 block mb-1">3. AI Marshruti</span>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  Bo'sh ob'ektlar hosil qilib <span className="text-slate-300">Waypoints</span> yarating. AI avtomobillariga <span className="text-slate-300">CarAI</span> qo'shib, waypoint ildizini (<span className="text-slate-200">pathRoot</span>) ulab qo'ying.
                </p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-900/20 border border-slate-850 rounded-lg font-mono text-[11px] text-slate-400 leading-relaxed">
              <span className="font-bold text-white block mb-0.5">Xavfsiz va Professional Arxitektura Maslahati:</span>
              O'yinda barcha ma'lumotlarni ishonchli saqlash uchun Unity <span className="text-indigo-400">PlayerPrefs</span>-dan tashqari lokal <span className="text-indigo-400">JSON/Binary</span> serialization formati bilan ishlaydigan <span className="text-slate-300">SaveSystem.cs</span> yozish lozim. Ma'lumotlarni havfsiz saqlash orqali poygachilarning mashinalari va pullari yo'qolishining oldi olinadi.
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
