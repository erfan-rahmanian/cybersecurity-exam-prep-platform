"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield,
  Activity,
  Award,
  Terminal,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  BookOpen,
  RefreshCw,
  HelpCircle,
  Brain,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  Sun,
  Moon,
  Info
} from "lucide-react";
import { getSeedQuestion, Question } from "@/lib/seedQuestions";

// Interfaces
interface UserAnswerState {
  selectedOption?: number;
  score?: number;
  textAnswer?: string;
  isCorrect?: boolean;
  gradingResult?: {
    score: number;
    status: "weak" | "partial" | "excellent";
    analysis: string;
    strengths: string;
    weaknesses: string;
    suggestedAnswer: string;
  } | null;
}

interface TopicProgress {
  completedIds: number[];
  answers: Record<number, UserAnswerState>;
}

export default function Home() {
  // Static Subject Configurations
  const subjects = [
    {
      id: "security+" as const,
      title: "CompTIA Security+",
      desc: "اصول هک قانونمند و زیرساخت‌‌های امنیتی شبکه، سیاست‌های احراز هویت و رمزنگاری داده‌ها.",
      levelText: "پروتکل‌ها و پایه‌های امنیت",
      color: "from-cyan-500 to-blue-600",
      accent: "cyan",
      badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-400 dark:border-cyan-800",
      glowClass: "shadow-[0_4px_20px_rgba(6,182,212,0.06)] dark:shadow-[0_0_15px_rgba(6,182,212,0.15)]",
      iconUrl: "https://img.icons8.com/color/96/shield.png",
      syllabus: [
        "CIA Triad, MFA, Cryptography",
        "IAM & Access Control Types",
        "Buffer Overflow & Memory Protections",
        "Phishing & Social Engineering Vectors"
      ]
    },
    {
      id: "ceh" as const,
      title: "Certified Ethical Hacker (CEH)",
      desc: "تکنیک‌های هک قانونمند، متدهای اسکن بسته‌ها، رپلی حملات و نحوه فرار از مکانیزم‌های دفاعی شبکه.",
      levelText: "تست نفوذ و حملات تهاجمی",
      color: "from-violet-500 to-purple-600",
      accent: "violet",
      badgeColor: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-400 dark:border-purple-800",
      glowClass: "shadow-[0_4px_20px_rgba(139,92,246,0.06)] dark:shadow-[0_0_15px_rgba(139,92,246,0.15)]",
      iconUrl: "https://img.icons8.com/color/96/hacker.png",
      syllabus: [
        "Active & Passive Footprinting",
        "TCP SYN / Port Scan Types",
        "SQL Injection: Error-Based & Blind",
        "WPA2 Krack & Wireless Spoofing",
        "IDS/IPS Fragmentation Evasion"
      ]
    },
    {
      id: "soc" as const,
      title: "SOC Analyst",
      desc: "مدیریت رویدادهای امنیتی، آنالیز لاگ‌های ویندوز، فیلترینگ هشدارهای امنیتی و سناریوهای پاسخ به رخداد.",
      levelText: "پایش رویدادها و دفاع سایبری",
      color: "from-emerald-500 to-teal-600",
      accent: "emerald",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800",
      glowClass: "shadow-[0_4px_20px_rgba(16,185,129,0.06)] dark:shadow-[0_0_15px_rgba(16,185,129,0.15)]",
      iconUrl: "https://img.icons8.com/fluency/96/radar.png",
      syllabus: [
        "Event Triage & Alert Management",
        "Windows Security Logon IDs",
        "Incident Response Containment Playbook",
        "Memory Forensics (Volatility)",
        "Apache/Nginx Log Parsing"
      ]
    }
  ];

  // GUI Tabs, selection, and Light/Dark Mode Theme
  const [activeTab, setActiveTab] = useState<"dashboard" | "exam" | "learn">("dashboard");
  const [selectedSub, setSelectedSub] = useState<"security+" | "ceh" | "soc">("security+");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try {
        const storedTheme = localStorage.getItem("cyberexams_theme");
        return storedTheme === "dark";
      } catch (e) {
        console.error(e);
      }
    }
    return false; // Gorgeous customizable light mode by default
  });

  // Quiz progression
  const [currentQuestionId, setCurrentQuestionId] = useState<number>(1);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [loadingQuestion, setLoadingQuestion] = useState<boolean>(false);

  // Local state persistence
  const [userProgress, setUserProgress] = useState<Record<string, TopicProgress>>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("cyberexams_progress");
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      "security+": { completedIds: [], answers: {} },
      ceh: { completedIds: [], answers: {} },
      soc: { completedIds: [], answers: {} }
    };
  });

  const [essayInput, setEssayInput] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);
  const [gradingResponse, setGradingResponse] = useState<boolean>(false);

  // Local logs terminal
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "Initializing Secure Core Simulator...",
    "System loaded. Vazirmatn rendering optimized.",
    "Deterministic Evaluation Module ONLINE"
  ]);

  // Sync state helpers
  const saveProgressToStorage = (updated: Record<string, TopicProgress>) => {
    try {
      localStorage.setItem("cyberexams_progress", JSON.stringify(updated));
      setUserProgress(updated);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTheme = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    if (typeof window !== "undefined") {
      localStorage.setItem("cyberexams_theme", nextMode ? "dark" : "light");
    }
    logTerminal(`پوسته بصری به حالت ${nextMode ? "شامگاهی (Elegant Dark)" : "روز گشوده (Light Mode)"} تغییر یافت.`);
  };

  const logTerminal = (msg: string) => {
    const time = new Date().toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    setTerminalLogs(prev => [...prev.slice(-3), `[${time}] ${msg}`]);
  };

  // Question Loader (Now fully local & fast)
  const loadQuestion = (category: "security+" | "ceh" | "soc", id: number) => {
    setTimeout(() => {
      setLoadingQuestion(true);
      setCurrentQuestion(null);
      setShowHint(false);

      const savedAns = userProgress[category]?.answers[id];
      setEssayInput(savedAns?.textAnswer || "");

      try {
        const q = getSeedQuestion(category, id);
        setCurrentQuestion(q);
        logTerminal(`سوال ${id} مبحث ${category.toUpperCase()} با موفقیت بارگذاری شد.`);
      } catch (e) {
        console.error(e);
        logTerminal(`خطا در بازیابی ساختار سناریوی ${id}`);
      } finally {
        setLoadingQuestion(false);
      }
    }, 0);
  };

  useEffect(() => {
    if (activeTab === "exam") {
      loadQuestion(selectedSub, currentQuestionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionId, selectedSub, activeTab]);

  // Navigation Questions
  const navigateQuestion = (dir: "next" | "prev") => {
    if (dir === "next" && currentQuestionId < 100) {
      setCurrentQuestionId(prev => prev + 1);
    } else if (dir === "prev" && currentQuestionId > 1) {
      setCurrentQuestionId(prev => prev - 1);
    }
  };

  // Multiple Choice Selection Answer Handler
  const selectOption = (optIndex: number) => {
    if (!currentQuestion || currentQuestion.type !== "multiple") return;

    const isCorrect = optIndex === currentQuestion.correctOption;
    const prg = JSON.parse(JSON.stringify(userProgress)) as Record<string, TopicProgress>;

    if (!prg[selectedSub].completedIds.includes(currentQuestionId)) {
      prg[selectedSub].completedIds.push(currentQuestionId);
    }

    prg[selectedSub].answers[currentQuestionId] = {
      selectedOption: optIndex,
      isCorrect,
      score: isCorrect ? 10 : 0
    };

    saveProgressToStorage(prg);
    logTerminal(`سوال تستی ${currentQuestionId} ثبت پاسخ شد: ${isCorrect ? "درست ✅" : "نادرست ❌"}`);
  };

  // Deterministic local essay answers grading system (No AI API, fully local and programmatical)
  const gradeEssayAnswerLocally = (question: Question, answer: string) => {
    const rawNormalized = answer.toLowerCase().trim();
    
    // Normalize Persian typographic characters for solid keyword matching
    const normalize = (str: string) => {
      return str
        .replace(/ی/g, "ی")
        .replace(/ي/g, "ی")
        .replace(/ک/g, "ک")
        .replace(/ك/g, "ک")
        .replace(/\s+/g, " ")
        .trim();
    };

    const normAnswer = normalize(rawNormalized);
    const keywords = question.keywords || [];

    if (normAnswer.length < 15) {
      return {
        score: 1,
        status: "weak" as const,
        analysis: "پاسخ ارسال‌شده بسیار مختصر و فاقد اطلاعات تحلیلی کافی است. لطفاً حداقل در یک یا دو جمله سناریو را بررسی کنید.",
        strengths: "تلاش اولیه برای نوشتن پاسخ تئوری.",
        weaknesses: "عدم استفاده از کلیدواژه‌های امنیتی و پارامترهای اصلی سناریو.",
        suggestedAnswer: question.explanation
      };
    }

    const matched: string[] = [];
    const missing: string[] = [];

    keywords.forEach(kw => {
      const normKw = normalize(kw.toLowerCase());
      if (normAnswer.includes(normKw)) {
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const matchedCount = matched.length;
    const totalCount = keywords.length || 1;
    
    // Base keywords score (out of 8 pts)
    const keywordScore = Math.round((matchedCount / totalCount) * 8);
    // Length bonus (out of 2 pts)
    const lengthBonus = normAnswer.length > 80 ? 2 : (normAnswer.length > 40 ? 1 : 0);
    const score = Math.max(1, Math.min(10, keywordScore + lengthBonus));

    let status: "weak" | "partial" | "excellent" = "weak";
    if (score >= 8) {
      status = "excellent";
    } else if (score >= 4) {
      status = "partial";
    }

    let analysis = "";
    let strengths = "";
    let weaknesses = "";

    if (status === "excellent") {
      analysis = "پاسخ تشریحی شما بسیار کامل، ساختاریافته و با تسلط کامل بر مفاهیم امنیت سایبری و ابزارهای مرتبط نوشته شده است.";
      strengths = `شما به درستی مفاهیم حساس [${matched.join("، ")}] را شرح داده‌اید که ستون اصلی این مبحث است.`;
      weaknesses = "نقطه ضعف عمده‌ای یافت نشد. پاسخ شما نمره کامل و عالی را کسب کرد.";
    } else if (status === "partial") {
      analysis = "پاسخ شما تا حدودی مرتبط است و مفاهیم اولیه را پوشش داده است، اما نیاز به تکمیل جزئیات فنی و اشاره به کلیدواژه‌های مرجع دارد.";
      strengths = matched.length > 0 
        ? `اشاره مناسب به مفاهیم کلیدی [${matched.join("، ")}] که گام مثبتی است.`
        : "ارسال متنی بلند و با ساختار معتبر.";
      weaknesses = missing.length > 0
        ? `عدم اشاره یا کم‌رنگ بودن مفاهیم حائز اهمیتی نظیر [${missing.join("، ")}]. توصیه می‌شود این موارد را تحلیل کنید.`
        : "جزئیات فنی پاسخ نیاز به ارتقا دارد.";
    } else {
      analysis = "پاسخ ارسال شده ضعیف است و شامل مفاهیم حاکمیتی و کلیدی خواسته شده در سوال نمی‌گردد.";
      strengths = matched.length > 0 
        ? `شناسایی مقدماتی کلمه [${matched.join("، ")}].`
        : "ثبت پاسخ متنی برای سوال.";
      weaknesses = `عدم اشاره به پایه‌ای ترین اصطلاحات مورد انتظار مانند [${missing.join("، ")}]. پیشنهاد می‌شود پاسخ کامل مرجع را به دقت مطالعه کنید.`;
    }

    return {
      score,
      status,
      analysis,
      strengths,
      weaknesses,
      suggestedAnswer: question.explanation
    };
  };

  const gradeEssayAnswer = async () => {
    if (!currentQuestion || currentQuestion.type !== "essay" || !essayInput.trim()) return;

    setGradingResponse(true);
    logTerminal(`ارسال پاسخ تشریحی سوال ${currentQuestionId} جهت ارزیابی هوشمند و تحلیل لکسیکال...`);

    try {
      const response = await fetch("/api/exam/grade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userAnswer: essayInput,
          category: selectedSub,
          id: currentQuestionId,
        }),
      });

      if (!response.ok) {
        throw new Error("خطا در سیستم ارزیابی هوشمند");
      }

      const report = await response.json();
      const prg = JSON.parse(JSON.stringify(userProgress)) as Record<string, TopicProgress>;

      if (!prg[selectedSub].completedIds.includes(currentQuestionId)) {
        prg[selectedSub].completedIds.push(currentQuestionId);
      }

      prg[selectedSub].answers[currentQuestionId] = {
        textAnswer: essayInput,
        score: report.score,
        isCorrect: report.score >= 5,
        gradingResult: report,
      };

      saveProgressToStorage(prg);
      logTerminal(`ارزیابی سوال تشریحی ${currentQuestionId} با نمره ${report.score}/۱۰ به ثبت رسید.`);
    } catch (error) {
      console.error("Failed to grade using API, falling back to local deterministic engine:", error);
      logTerminal(`ارتباط موقت متوقف شد. لود سیستم تحلیل محلی برای ارزیابی پاسخ...`);

      const report = gradeEssayAnswerLocally(currentQuestion, essayInput);
      const prg = JSON.parse(JSON.stringify(userProgress)) as Record<string, TopicProgress>;

      if (!prg[selectedSub].completedIds.includes(currentQuestionId)) {
        prg[selectedSub].completedIds.push(currentQuestionId);
      }

      prg[selectedSub].answers[currentQuestionId] = {
        textAnswer: essayInput,
        score: report.score,
        isCorrect: report.score >= 5,
        gradingResult: report,
      };

      saveProgressToStorage(prg);
    } finally {
      setGradingResponse(false);
    }
  };

  // Reset progress logic
  const handleReset = () => {
    const confirmation = window.confirm(
      "آیا مطمئن هستید که می‌خواهید پیشرفت این آزمون ۱۰۰ سوالی را به طور کامل پاک کنید؟"
    );
    if (!confirmation) return;

    const prg = { ...userProgress };
    prg[selectedSub] = { completedIds: [], answers: {} };
    saveProgressToStorage(prg);
    setCurrentQuestionId(1);
    logTerminal(`پیشرفت مبحث ${selectedSub.toUpperCase()} به کلی بازنشانی گردید.`);
    loadQuestion(selectedSub, 1);
  };

  // Calculate statistics
  const getSubjectStats = (subId: "security+" | "ceh" | "soc") => {
    const progress = userProgress[subId];
    if (!progress) return { percent: 0, correct: 0, avgScore: "0" };

    const totalCompleted = progress.completedIds.length;
    const percent = Math.min(100, Math.round((totalCompleted / 100) * 100));

    let correctCount = 0;
    let totalScore = 0;
    let gradedCount = 0;

    Object.entries(progress.answers).forEach(([_, state]) => {
      if (state.isCorrect) correctCount++;
      if (state.score !== undefined) {
        totalScore += state.score;
        gradedCount++;
      }
    });

    const avgScore = gradedCount > 0 ? (totalScore / gradedCount).toFixed(1) : "0";
    return {
      percent,
      correct: correctCount,
      avgScore
    };
  };

  const getDifficultyTitle = (id: number) => {
    if (id <= 33) return "آسان (پایه‌ها و مفاهیم بنیادین)";
    if (id <= 66) return "متوسط (سناریوها، ابزارها و تست نفوذ)";
    return "سخت (کدهای حمله، پلی‌بوک عملیاتی و فارنزیک)";
  };

  const getDifficultyColor = (id: number) => {
    if (id <= 33) {
      return isDarkMode
        ? "text-emerald-400 bg-emerald-950/40 border-emerald-900"
        : "text-emerald-700 bg-emerald-50 border-emerald-200";
    }
    if (id <= 66) {
      return isDarkMode
        ? "text-cyan-400 bg-cyan-950/40 border-cyan-800"
        : "text-cyan-700 bg-cyan-50 border-cyan-200";
    }
    return isDarkMode
      ? "text-purple-400 bg-purple-950/40 border-purple-900"
      : "text-purple-700 bg-purple-50 border-purple-200";
  };

  const totalCompletedCount =
    userProgress["security+"].completedIds.length +
    userProgress["ceh"].completedIds.length +
    userProgress["soc"].completedIds.length;

  const totalProgressPercent = Math.min(100, Math.round((totalCompletedCount / 300) * 100));

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? "bg-[#0A0B0E] text-slate-100 selection:bg-blue-600/30 selection:text-blue-100"
          : "bg-[#F8FAFC] text-slate-800 selection:bg-blue-100 selection:text-blue-900"
      } flex flex-col justify-between px-4 md:px-8 py-6 transition-colors duration-300 font-sans`}
      id="main-applet-container"
    >
      {/* GLOBAL HEADER */}
      <header
        className={`border-b ${
          isDarkMode ? "border-slate-900 bg-[#0A0B0E]" : "border-slate-205/85 bg-white shadow-sm"
        } pb-5 mb-8 rounded-2xl p-4 transition-all duration-300`}
        id="global-header-panel"
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 flex items-center justify-center shrink-0">
              <img src="https://img.icons8.com/fluency/96/shield.png" className="h-10 w-10" alt="Cyber Academy Logo" />
            </div>
            <div>
              <h1 className={`text-lg font-bold tracking-tight ${isDarkMode ? "text-white" : "text-slate-950"} flex items-center gap-2`}>
                آکادمی آزمون‌های امنیت سایبری
                <span className={`text-[10px] uppercase font-mono tracking-widest ${
                  isDarkMode 
                    ? "bg-blue-950 border border-blue-800 text-blue-400" 
                    : "bg-blue-50 border border-blue-200 text-blue-700"
                } px-2 py-0.5 rounded-full font-bold`}>
                  v3.5 Local Core
                </span>
              </h1>
              <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>کنسول شبیه‌ساز سناریو محور تستی و تشریحی بدون نیاز به اینترنت</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Header tab switcher */}
            <div className={`flex items-center gap-1.5 ${isDarkMode ? "bg-slate-950/80 border-slate-900" : "bg-slate-100 border-slate-200/80"} p-1.5 rounded-xl border`}>
              <button
                onClick={() => {
                  setActiveTab("dashboard");
                  logTerminal("ورود به داشبورد پیشخوان اصلی.");
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition duration-250 cursor-pointer ${
                  activeTab === "dashboard"
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                    : `${isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-950"}`
                }`}
              >
                کنسول اصلی
              </button>
              <button
                onClick={() => {
                  setActiveTab("learn");
                  logTerminal("ورود به بخش کارت‌های مرور درسنامه.");
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition duration-250 cursor-pointer ${
                  activeTab === "learn"
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                    : `${isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-950"}`
                }`}
              >
                کارت‌های مرور درسنامه
              </button>
            </div>

            {/* HIGH CONTRACT LIGHT/DARK TOGGLER WITH ICONS8 */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border ${
                isDarkMode
                  ? "bg-slate-950 border-slate-850 text-amber-400 hover:text-amber-300"
                  : "bg-white border-slate-250 text-indigo-600 hover:bg-slate-50 shadow-sm"
              } transition-all duration-300 cursor-pointer`}
              title={isDarkMode ? "تغییر به لایت مود" : "تغییر به دارک مود"}
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
          </div>
          
        </div>
      </header>

      {/* CORE WRAPPER */}
      <main className="max-w-7xl mx-auto w-full flex-1">
        
        {/* VIEW 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* HERO PANEL */}
            <div className={`relative overflow-hidden rounded-2xl border ${
              isDarkMode 
                ? "border-slate-800 bg-[#0F1115] hover:bg-[#15181E]" 
                : "border-slate-200 bg-white hover:bg-slate-50/50 shadow-[0_4px_30px_rgba(0,0,0,0.01)]"
            } p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 transition-colors duration-300`}
            id="hero-dashboard-card"
            >
              <div className="space-y-3 z-10 text-right md:max-w-xl">
                <div className={`inline-flex items-center gap-1.5 ${
                  isDarkMode 
                    ? "bg-emerald-950/80 border border-emerald-900 text-emerald-400" 
                    : "bg-emerald-50 border border-emerald-250 text-emerald-700"
                } text-[10px] px-2.5 py-1 rounded-full font-bold`}>
                  <Activity className="h-3 w-3 shrink-0" />
                  سامانه سنجش و آماده‌سازی آنلاین مرجع سکیوریتی
                </div>
                <h2 className={`text-xl md:text-2xl font-black ${isDarkMode ? "text-white" : "text-slate-950"} leading-tight`}>
                  آزمون جامع ۳۰۰ سواله امنیت شبکه و تست نفوذ
                </h2>
                <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed`}>
                  سه آزمون جامع ۱۰۰ سواله در سرفصل‌های رسمی Security+ (مفاهیم و سه‌گانه امنیت)، CEH (هک اخلاقی و تست‌ نفوذ عملیاتی)، و SOC Analyst (تحلیل دفاع و تریاژ حوادث). سوالات به تدریج از پایه‌های تئوری به سناریوهای عمیق، لاگ‌های لینوکس و باج‌افزارها افزایش درجه سختی می‌یابند.
                </p>
              </div>

              {/* Award progress badge using Icons8 Medal */}
              <div className={`flex flex-col items-center justify-center p-6 ${
                isDarkMode ? "bg-slate-950/60 border-slate-900" : "bg-slate-50 border-slate-200"
              } border rounded-xl min-w-[200px] hover:border-blue-500/40 transition duration-300`}>
                <img src="https://img.icons8.com/fluency/96/diploma.png" className="h-10 w-10 mb-2 animate-bounce" alt="Diploma Award" />
                <span className={`text-[11px] ${isDarkMode ? "text-slate-500" : "text-slate-500"} uppercase tracking-widest font-mono font-bold`}>پیشرفت کل آکادمی</span>
                <b className={`text-3xl font-black ${isDarkMode ? "text-white" : "text-slate-950"} tracking-tight mt-1 font-mono`}>{totalProgressPercent}%</b>
                <span className={`text-[10px] ${isDarkMode ? "text-slate-400" : "text-slate-500"} mt-1 font-mono`}>({totalCompletedCount} از ۳۰۰ سوال)</span>
              </div>
            </div>

            {/* SYLLABUS TOPICS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="subject-cards-grid">
              {subjects.map(sub => {
                const stats = getSubjectStats(sub.id);
                const isSelected = selectedSub === sub.id;

                return (
                  <div
                    key={sub.id}
                    className={`border rounded-xl transition duration-300 relative flex flex-col justify-between overflow-hidden ${
                      isDarkMode 
                        ? `bg-[#0F1115] ${sub.glowClass} ${isSelected ? "border-blue-500/50" : "border-slate-800 hover:border-slate-700"}` 
                        : `bg-white ${sub.glowClass} ${isSelected ? "border-blue-500" : "border-slate-200/80 hover:border-slate-350 hover:shadow-md"}`
                    }`}
                  >
                    <div className="p-5 space-y-4">
                      
                      <div className={`flex items-center justify-between border-b ${isDarkMode ? "border-slate-900" : "border-slate-100"} pb-3`}>
                        <div className="flex items-center gap-2">
                          <img src={sub.iconUrl} className="h-6 w-6 shrink-0" alt={`${sub.title} icon`} />
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border ${sub.badgeColor} font-mono uppercase`}>
                            {sub.id}
                          </span>
                        </div>
                        <span className={`text-xs ${isDarkMode ? "text-slate-500" : "text-slate-500"} font-medium`}>{sub.levelText}</span>
                      </div>

                      <div className="space-y-2">
                        <h3 className={`text-base font-bold ${isDarkMode ? "text-white" : "text-slate-950"} tracking-tight`}>{sub.title}</h3>
                        <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed min-h-[3.5rem]`}>{sub.desc}</p>
                      </div>

                      {/* Course statistics card inside */}
                      <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200"} p-3 rounded-lg border text-xs space-y-2`}>
                        <div className="flex justify-between items-center text-slate-500 text-[11px]">
                          <span>تکمیل‌شده:</span>
                          <span className={`font-mono ${isDarkMode ? "text-white" : "text-slate-950"} font-bold`}>{stats.percent}% ({userProgress[sub.id].completedIds.length} از ۱۰۰)</span>
                        </div>
                        <div className={`h-1.5 w-full ${isDarkMode ? "bg-slate-900" : "bg-slate-200"} rounded-full overflow-hidden`}>
                          <div
                            className="h-full bg-blue-500 rounded-full transition-all duration-300"
                            style={{ width: `${stats.percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center pt-1 text-[10px] text-slate-500">
                          <span>میانگین نمره تشریحی:</span>
                          <span className="text-blue-500 dark:text-blue-400 font-bold font-mono">{stats.avgScore} / ۱۰</span>
                        </div>
                      </div>

                      {/* Topics outline micro-pills */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 block uppercase">مهم‌ترین سرفصل‌های سنجش:</span>
                        <div className="flex flex-wrap gap-1">
                          {sub.syllabus.map((topic, index) => (
                            <span key={index} className={`text-[9px] ${
                              isDarkMode 
                                ? "bg-slate-900 text-slate-300 border-slate-800" 
                                : "bg-slate-100 text-slate-650 border-slate-200/60"
                            } px-2 py-0.5 rounded border font-medium`}>
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className={`p-5 border-t ${isDarkMode ? "border-slate-900 bg-slate-950/30" : "border-slate-100 bg-slate-50/50"}`}>
                      <button
                        onClick={() => {
                          setSelectedSub(sub.id);
                          setCurrentQuestionId(1);
                          setActiveTab("exam");
                          logTerminal(`ورود به تالار ارزیابی هوشمند آزمون ${sub.title}.`);
                        }}
                        className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 ${
                          stats.percent > 0
                            ? "bg-slate-200 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-850"
                            : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:shadow-lg hover:shadow-blue-600/10"
                        }`}
                      >
                        {stats.percent > 0 ? "ادامه فرآیند ارزیابی" : "شروع آزمون ۱۰۰ سوالی"}
                        <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* CYBERSHELL LOGS PANEL */}
            <div className={`border ${isDarkMode ? "border-slate-850 bg-slate-950" : "border-slate-200 bg-slate-900"} rounded-xl p-4 font-mono select-none`}>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-3 text-xs text-slate-400">
                <span className="flex items-center gap-1 text-slate-300">
                  <Terminal className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                  Terminal Console v1.5_Local
                </span>
                <span className="text-[10px] text-emerald-400 uppercase tracking-widest flex items-center gap-1 font-bold">
                  <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-ping" />
                  active mode
                </span>
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                {terminalLogs.map((log, index) => (
                  <p key={index} className="leading-relaxed whitespace-pre-wrap">
                    {log}
                  </p>
                ))}
              </div>
            </div>

          </motion.div>
        )}

        {/* VIEW 2: EXAM INTERFACE */}
        {activeTab === "exam" && (
          <div className="space-y-6">
            
            {/* Quick Header controls */}
            <div className={`flex flex-col md:flex-row items-center justify-between gap-4 border ${
              isDarkMode ? "border-slate-850 bg-slate-950/40" : "border-slate-200 bg-white shadow-sm"
            } p-4 rounded-xl`}>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveTab("dashboard");
                    logTerminal("برگشت به داشبورد پیشخوان.");
                  }}
                  className={`p-2 rounded-lg ${
                    isDarkMode ? "bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  } transition cursor-pointer`}
                  title="بازگشت به پیشخوان"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className={`h-4 w-[1px] ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`} />
                <div>
                  <h3 className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-slate-950"} flex items-center gap-1.5`}>
                    پنل سوالات آزمون ۱۰۰ سوالی:
                    <span className="text-cyan-600 dark:text-cyan-400 uppercase font-mono bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-900 px-2.5 py-0.5 rounded text-[11px] font-bold">
                      {selectedSub.toUpperCase()}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    برای هر سوال تستی یا تشریحی، روی شماره‌ی دایره مربوطه ضربه بزنید (آسان به سخت).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-950 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/30 transition flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  پاکسازی پیشرفت آزمون
                </button>
              </div>
            </div>

            {/* BUBBLE NAVIGATION GRID */}
            <div className={`border ${isDarkMode ? "border-slate-850 bg-slate-900/50" : "border-slate-200 bg-white shadow-sm"} p-4 rounded-xl space-y-3`}>
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 dark:border-slate-850/50 pb-2">
                <span>نقشه پیمایش ۱۰۰ سوال آزمون (سطح آسان به سخت):</span>
                <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400 font-bold">
                  پیشرفت: {getSubjectStats(selectedSub).percent}% completed
                </span>
              </div>
              
              <div className="grid grid-cols-10 sm:grid-cols-20 gap-1.5 justify-center max-h-[160px] overflow-y-auto pr-1">
                {Array.from({ length: 100 }, (_, i) => {
                  const qNum = i + 1;
                  const isCurrent = currentQuestionId === qNum;
                  const answered = userProgress[selectedSub]?.answers[qNum];
                  const completed = userProgress[selectedSub]?.completedIds.includes(qNum);

                  let bgClass = isDarkMode
                    ? "bg-slate-950 border border-slate-800 text-slate-500 hover:border-slate-700 hover:text-white"
                    : "bg-white border border-slate-200 text-slate-400 hover:border-slate-350 hover:bg-slate-50 hover:text-slate-800";
                  
                  if (completed) {
                    if (answered?.isCorrect) {
                      bgClass = isDarkMode 
                        ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200";
                    } else if (answered?.isCorrect === false) {
                      bgClass = isDarkMode
                        ? "bg-red-950/60 text-red-400 border-red-900/40"
                        : "bg-red-50 text-red-700 border-red-200";
                    } else {
                      bgClass = isDarkMode
                        ? "bg-cyan-950 text-cyan-400 border-cyan-800"
                        : "bg-cyan-50 text-cyan-700 border-cyan-200";
                    }
                  }

                  if (isCurrent) {
                    bgClass += " ring-2 ring-blue-500 ring-offset-2 " + (isDarkMode ? "ring-offset-[#0A0B0E]" : "ring-offset-white");
                  }

                  return (
                    <button
                      key={qNum}
                      onClick={() => setCurrentQuestionId(qNum)}
                      className={`h-7 w-7 rounded-lg text-[10px] font-bold font-mono transition inline-flex items-center justify-center cursor-pointer ${bgClass}`}
                    >
                      {qNum}
                    </button>
                  );
                })}
              </div>

              {/* Difficulty indicators explanation */}
              <div className="flex flex-wrap gap-4 pt-1.5 text-[10px] text-slate-500 border-t border-slate-100 dark:border-slate-850/40 justify-center">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  آسان (۱ تا ۳۳)
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-cyan-500" />
                  متوسط (۳۴ تا ۶۶)
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-purple-500" />
                  سخت (۶۷ تا ۱۰۰)
                </span>
                <span className="flex items-center gap-1">
                  • تستی: فرد | تشریحی: زوج
                </span>
              </div>
            </div>

            {/* MAIN ACTIVE EXAM PANEL GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Question container box (col-span 2) */}
              <div className="lg:col-span-2 space-y-4">
                
                <AnimatePresence mode="wait">
                  {loadingQuestion ? (
                    <div className={`border ${isDarkMode ? "border-slate-850 bg-slate-900" : "border-slate-205 bg-white"} rounded-xl p-16 flex flex-col items-center justify-center space-y-3`}>
                      <RefreshCw className="h-8 w-8 text-cyan-500 animate-spin" />
                      <p className="text-xs text-slate-500">در حال رندر و تحلیل هوشمند محلی...</p>
                    </div>
                  ) : currentQuestion ? (
                    <motion.div
                      key={currentQuestion.id}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`border ${
                        isDarkMode ? "border-slate-850 bg-[#0F1115]" : "border-slate-200 bg-white shadow-md"
                      } rounded-xl overflow-hidden flex flex-col justify-between min-h-[420px]`}
                    >
                      {/* Sub-header status bar within card */}
                      <div className={`p-4 ${isDarkMode ? "bg-slate-950/60 border-slate-850" : "bg-slate-50 border-b border-slate-200/80"} flex flex-wrap items-center justify-between gap-2.5`}>
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-bold ${isDarkMode ? "text-slate-400" : "text-slate-650"}`}>سوال {currentQuestion.id} از ۱۰۰</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase font-mono ${getDifficultyColor(currentQuestion.id)}`}>
                            {currentQuestion.difficulty}
                          </span>
                        </div>
                        <span className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} font-semibold`}>سرفصل: {currentQuestion.syllabusTopic}</span>
                      </div>

                      {/* Question Text zone */}
                      <div className="p-6 space-y-6">
                        
                        <div className="space-y-4">
                          <div className="flex gap-2">
                            <span className={`h-6 w-6 rounded-md ${
                              isDarkMode ? "bg-blue-600/20 text-blue-400 border-blue-900" : "bg-blue-50 text-blue-700 border-blue-200"
                            } border flex items-center justify-center shrink-0 font-bold font-mono text-xs shadow-sm`}>Q</span>
                            <h4 className={`text-sm lg:text-base font-bold ${isDarkMode ? "text-slate-100" : "text-slate-950"} leading-relaxed text-right`}>
                              {currentQuestion.questionText}
                            </h4>
                          </div>

                          {/* Beautiful Icons8 powered hint banner */}
                          {currentQuestion.hint && (
                            <div className={`p-3 rounded-lg border ${
                              isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-amber-50/55 border-amber-200"
                            }`}>
                              <button
                                onClick={() => setShowHint(!showHint)}
                                className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-cyan-400 hover:underline font-bold cursor-pointer"
                              >
                                <img src="https://img.icons8.com/fluency/48/idea.png" className="h-4 w-4" alt="Hint Icon" />
                                {showHint ? "مخفی کردن راهنمایی" : "نمایش راهنمایی برای حل"}
                              </button>
                              
                              {showHint && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  className="mt-2 text-xs text-slate-600 dark:text-cyan-300 leading-relaxed font-normal"
                                >
                                  {currentQuestion.hint}
                                </motion.div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* RENDER QUESTION SPECIFIC INPUT MODULES */}
                        {currentQuestion.type === "multiple" ? (
                          // MULTIPLE CHOICE TYPE (Odds)
                          <div className="space-y-2.5">
                            {currentQuestion.options?.map((option, idx) => {
                              const userAns = userProgress[selectedSub]?.answers[currentQuestionId];
                              const isSelected = userAns?.selectedOption === idx;
                              const isCorrectOption = idx === currentQuestion.correctOption;

                              let btnStyle = isDarkMode
                                ? "bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:text-white"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900";
                              
                              if (userAns !== undefined) {
                                if (isCorrectOption) {
                                  btnStyle = isDarkMode
                                    ? "bg-emerald-950/60 border-emerald-800 text-emerald-400 font-bold"
                                    : "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold shadow-sm";
                                } else if (isSelected) {
                                  btnStyle = isDarkMode
                                    ? "bg-red-950/60 border-red-900/60 text-red-100"
                                    : "bg-red-50 border-red-300 text-red-800 shadow-sm";
                                } else {
                                  btnStyle = "bg-transparent border-slate-200 dark:border-slate-850 text-slate-400 opacity-50 cursor-not-allowed";
                                }
                              }

                              return (
                                <button
                                  key={idx}
                                  disabled={userAns !== undefined}
                                  onClick={() => selectOption(idx)}
                                  className={`w-full p-3.5 rounded-xl border text-xs text-right transition cursor-pointer flex items-center justify-between gap-4 font-normal ${btnStyle}`}
                                >
                                  <span>{option}</span>
                                  {userAns !== undefined && isCorrectOption && (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                  )}
                                  {userAns !== undefined && isSelected && !isCorrectOption && (
                                    <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          // ESSAY TYPE (Evens)
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className={`text-[11px] font-bold ${isDarkMode ? "text-slate-400" : "text-slate-600"} block`}>پاسخ تشریحی خود را در فضای زیر بنویسید:</label>
                              <textarea
                                value={essayInput}
                                onChange={(e) => setEssayInput(e.target.value)}
                                disabled={userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult !== undefined}
                                placeholder="پاسخ خود را شامل تعاریف پروتکل‌ها، تحلیل لاگ‌ها یا دستورات پاسخ بنویسید (مثلاً حداقل یک یا دو جمله)..."
                                className={`w-full min-h-[110px] p-3 text-xs ${
                                  isDarkMode ? "bg-slate-950 border-slate-850 text-slate-200" : "bg-white border-slate-250 text-slate-900 shadow-inner"
                                } rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-all font-light leading-relaxed`}
                              />
                            </div>

                            {/* Programmatic Grader button with Icons8 brain */}
                            {userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult === undefined ? (
                              <button
                                onClick={gradeEssayAnswer}
                                disabled={gradingResponse || !essayInput.trim()}
                                className="px-4 py-2.5 hover:shadow-lg hover:shadow-indigo-600/10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
                              >
                                {gradingResponse ? (
                                  <>
                                    <RefreshCw className="h-3.5 w-3.5 animate-spin shrink-0" />
                                    در حال تحلیل لکسیکال پاسخ...
                                  </>
                                ) : (
                                  <>
                                    <img src="https://img.icons8.com/fluency/48/brainstorming.png" className="h-5 w-5" alt="Brain Icon" />
                                    ارسال و تصحیح محلی (نمره‌دهی فوری)
                                  </>
                                )}
                              </button>
                            ) : null}

                            {/* ESSAY DETAILED PROGRAMMATICAL ANALYSIS REPORT */}
                            {userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult && (
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`mt-4 border ${
                                  isDarkMode 
                                    ? "border-blue-900 bg-blue-950/20" 
                                    : "border-blue-200 bg-blue-50/45 shadow-sm"
                                } p-4 rounded-xl space-y-3`}
                              >
                                <div className={`flex items-center justify-between border-b ${isDarkMode ? "border-blue-900/60" : "border-blue-200/60"} pb-2`}>
                                  <div className="flex items-center gap-1.5">
                                    <img src="https://img.icons8.com/fluency/48/diploma.png" className="h-5 w-5" alt="Award Badge" />
                                    <span className={`text-xs font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>گزارش خلاصه ارزیابی و تصحیح هوشمند:</span>
                                  </div>
                                  <span className="text-xs font-black font-mono bg-blue-600 text-white px-2.5 py-1 rounded-lg">
                                    نمره کسب شده: {userProgress[selectedSub]?.answers[currentQuestionId]?.score} / ۱۰
                                  </span>
                                </div>

                                <div className={`space-y-2 text-xs leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-700"} font-normal`}>
                                  <p><b>تحلیل کلی و دسته‌بندی نمره:</b> {userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult?.analysis}</p>
                                  <p className="text-emerald-600 dark:text-emerald-400"><b>نقاط مثبت پاسخ شما:</b> {userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult?.strengths}</p>
                                  <p className="text-rose-600 dark:text-rose-400"><b>ضعف‌ها و نیازمند بهبود:</b> {userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult?.weaknesses}</p>
                                </div>

                                <div className={`border-t ${isDarkMode ? "border-blue-900/40" : "border-blue-250/20"} pt-2 space-y-1`}>
                                  <span className="text-[11px] font-bold text-blue-600 dark:text-cyan-400 block flex items-center gap-1">
                                    <Info className="h-3.5 w-3.5" />
                                    پاسخ تشریحی کامل مرجع:
                                  </span>
                                  <p className={`text-xs ${
                                    isDarkMode ? "text-slate-300 bg-slate-950/60 border-slate-900" : "text-slate-800 bg-white border-slate-200"
                                  } leading-relaxed p-3 rounded-lg border font-normal`}>
                                    {userProgress[selectedSub]?.answers[currentQuestionId]?.gradingResult?.suggestedAnswer}
                                  </p>
                                </div>
                              </motion.div>
                            )}

                          </div>
                        )}

                      </div>

                      {/* BOTTOM NAVIGATION ZONE */}
                      <div className={`border-t ${
                        isDarkMode ? "border-slate-900 bg-slate-950/45" : "border-slate-100 bg-slate-50"
                      } p-4 flex items-center justify-between`}>
                        <button
                          onClick={() => navigateQuestion("prev")}
                          disabled={currentQuestionId === 1}
                          className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs ${
                            isDarkMode 
                              ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white" 
                              : "bg-white border-slate-205 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
                          } disabled:opacity-30 disabled:pointer-events-none cursor-pointer`}
                        >
                          <ChevronRight className="h-4 w-4 shrink-0" />
                          سوال قبلی
                        </button>

                        <div className={`text-xs ${isDarkMode ? "text-slate-500" : "text-slate-500"} font-bold tracking-wider`}>
                          {getDifficultyTitle(currentQuestionId)}
                        </div>

                        <button
                          onClick={() => navigateQuestion("next")}
                          disabled={currentQuestionId === 100}
                          className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs ${
                            isDarkMode 
                              ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white" 
                              : "bg-white border-slate-205 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
                          } disabled:opacity-30 disabled:pointer-events-none cursor-pointer`}
                        >
                          سوال بعدی
                          <ChevronLeft className="h-4 w-4 shrink-0" />
                        </button>
                      </div>

                    </motion.div>
                  ) : (
                    <div className="border border-slate-200 rounded-xl bg-white p-12 text-center text-slate-400">
                      پوشه تعریف فرعی خالی است. مجدداً سوال را بارگذاری کنید.
                    </div>
                  )}
                </AnimatePresence>

              </div>

              {/* Sidebar stats panel (col-span 1) */}
              <div className="space-y-6">
                
                {/* Subject Info details */}
                <div className={`border ${
                  isDarkMode ? "border-slate-805 bg-[#0F1115]" : "border-slate-200 bg-white shadow-sm"
                } rounded-xl p-5 space-y-4`}>
                  <h4 className={`text-sm font-bold ${isDarkMode ? "text-slate-200" : "text-slate-900"} border-b ${
                    isDarkMode ? "border-slate-900" : "border-slate-100"
                  } pb-2`}>سنجش آمادگی مبحث</h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs text-slate-500">
                      <span>تکمیل شده:</span>
                      <span className={`font-mono ${isDarkMode ? "text-slate-100" : "text-slate-900"} font-bold`}>{getSubjectStats(selectedSub).percent}%</span>
                    </div>
                    <div className={`h-2 w-full ${isDarkMode ? "bg-slate-950" : "bg-slate-100"} rounded-full overflow-hidden`}>
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${getSubjectStats(selectedSub).percent}%` }}
                      />
                    </div>
                  </div>

                  <div className={`pt-3 border-t ${
                    isDarkMode ? "border-slate-900 text-slate-400" : "border-slate-100 text-slate-600"
                  } space-y-3 text-xs`}>
                    <div className="flex justify-between">
                      <span>تعداد سوالات درست:</span>
                      <b className="text-emerald-600 dark:text-emerald-400 font-mono">{getSubjectStats(selectedSub).correct} سوال</b>
                    </div>
                    <div className="flex justify-between">
                      <span>میانگین نمره‌دهی تشریحی:</span>
                      <b className="text-blue-600 dark:text-cyan-400 font-mono">{getSubjectStats(selectedSub).avgScore} / ۱۰</b>
                    </div>
                  </div>
                </div>

                {/* Difficulty Map Legend card with Icons8 Shield list */}
                <div className={`border ${
                  isDarkMode ? "border-slate-805 bg-[#0F1115]" : "border-slate-200 bg-white shadow-sm"
                } rounded-xl p-5 space-y-3`}>
                  <h4 className={`text-xs font-bold ${isDarkMode ? "text-slate-400" : "text-slate-700"} uppercase tracking-wider block`}>فلسفه پیشرفت تستی و تشریحی:</h4>
                  
                  <div className={`space-y-3 text-xs ${isDarkMode ? "text-slate-300" : "text-slate-600"} leading-relaxed font-normal`}>
                    <div className="flex gap-2.5">
                      <img src="https://img.icons8.com/color/48/checked.png" className="h-4 w-4 shrink-0" alt="Check Icon" />
                      <span><b>سوالات تستی (فرد):</b> سنجش مفاهیم پایه‌ای، تعاریف پروتکل‌ها، شناخت ابزارها و کدهای وضعیت.</span>
                    </div>
                    <div className="flex gap-2.5">
                      <img src="https://img.icons8.com/color/48/document.png" className="h-4 w-4 shrink-0" alt="Document Icon" />
                      <span><b>سوالات تشریحی (زوج):</b> آنالیز عمیق سناریوهای نفوذ، لاگ بدافزارها و طراحی استراتژی مهار حادثه.</span>
                    </div>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-500" : "text-slate-500"} border-t ${
                      isDarkMode ? "border-slate-900" : "border-slate-100"
                    } pt-2.5 block font-light`}>
                      آزمون‌ها بر اساس ساختار استاندارد طراحی شده‌اند. برای پاسخ‌های تشریحی، ارزیابی املایی و لکسیکال بر حسب کلمات تخصصی صورت می‌گیرد.
                    </p>
                  </div>
                </div>

                {/* Return dashboard button */}
                <button
                  onClick={() => {
                    setActiveTab("dashboard");
                    logTerminal("بازگشت به منوی پیشخوان.");
                  }}
                  className={`w-full py-3 rounded-xl border ${
                    isDarkMode 
                      ? "bg-slate-900 border-slate-850 text-slate-300 hover:text-white" 
                      : "bg-white border-slate-205 text-slate-700 hover:bg-slate-50 shadow-sm"
                  } text-xs font-bold cursor-pointer transition flex items-center justify-center gap-1.5`}
                >
                  <ArrowRight className="h-4 w-4" />
                  بازگشت به پیشخوان اصلی
                </button>

              </div>

            </div>

          </div>
        )}

        {/* VIEW 3: LEARN TAB */}
        {activeTab === "learn" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            
            {/* Learn Hero Heading */}
            <div className={`border ${
              isDarkMode ? "border-slate-850 bg-[#0F1115]" : "border-slate-200 bg-white shadow-sm"
            } rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4`}>
              <div className="flex items-center gap-3">
                <img src="https://img.icons8.com/fluency/96/study.png" className="h-10 w-10 shrink-0" alt="Learn study book shelf" />
                <div>
                  <h3 className={`text-base font-bold ${isDarkMode ? "text-slate-100" : "text-slate-950"} flex items-center gap-2`}>
                    کارت‌های مرور سریع و درسنامه
                  </h3>
                  <p className="text-xs text-slate-500">
                    درسنامه خلاصه و فشرده مباحث سه‌گانه امنیت سایبری دسته‌بندی شده از سطح آسان به سخت.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveTab("dashboard");
                  logTerminal("بازگشت به پیشخوان.");
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isDarkMode 
                    ? "bg-slate-900 text-slate-300 hover:text-white border border-slate-800" 
                    : "bg-white border border-slate-250 text-slate-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                بازگشت به پیشخوان اصلی
              </button>
            </div>

            {/* SYLLABUS DOCUMENT REVIEW TABS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Box 1: Security+ Summary */}
              <div className={`border ${isDarkMode ? "border-slate-850 bg-[#0F1115]" : "border-slate-201 bg-white shadow-sm"} rounded-xl p-5 space-y-4`}>
                <div className={`flex justify-between items-center border-b ${isDarkMode ? "border-slate-900" : "border-slate-100"} pb-3`}>
                  <div className="flex items-center gap-2">
                    <img src="https://img.icons8.com/color/96/shield.png" className="h-6 w-6 shrink-0" alt="Security Plus badge" />
                    <span className="text-xs font-extrabold font-mono tracking-wider bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-400 dark:border dark:border-cyan-900 px-2.5 py-0.5 rounded">
                      SECURITY+
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">پایه تا متوسط</span>
                </div>

                <div className="space-y-4">
                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 block mb-1">۱. پایه‌ها و مثلث CIA Triad</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      <b>محرمانگی:</b> جلوگیری از دیدن داده‌ها برای چشمان نامحرم (با متدهایی مانند رمزگذاری AES). <br/>
                      <b>یکپارچگی:</b> تایید صحت و عدم دستکاری داده‌ها (با کدهای رمزنگاری هش نظیر SHA256). <br/>
                      <b>دسترس‌پذیری:</b> بقا و آنلاین بودن سرویس‌ها برای یوزرهای معتبر (با افزونگی دیسک RAID یا فایروال‌های ضد DDoS).
                    </p>
                  </div>

                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 block mb-1">۲. احراز هویت و پسیو فیشینگ</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      پروتکل PAP اطلاعات پسورد کلاینت را به صورت خام روی پورت انتقال می‌دهد که پسیو شنود می‌شود. پروتکل CHAP با فرستادن چالش تصحیح هشدار کلاینت را تایید می‌کند. متدهایی چون MFA امنیت کلاینت را به چند لولا گره می‌زند.
                    </p>
                  </div>

                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 block mb-1">۳. سرریز بافر و ASLR</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      تلاش مهاجمان برای بارگذاری سرریز در متغیرها با نوشتن دیتا بیش از فضای بافر که به کرش منجر می‌شود. تکنولوژی ASLR با تصادفی ساختن مستمر آدرس حافظه اجرای متغیرها، پریدن مهاجم به کتابخانه‌های اجرایی هک را غیر ممکن می‌کند.
                    </p>
                  </div>
                </div>
              </div>

              {/* Box 2: CEH Summary */}
              <div className={`border ${isDarkMode ? "border-slate-850 bg-[#0F1115]" : "border-slate-201 bg-white shadow-sm"} rounded-xl p-5 space-y-4`}>
                <div className={`flex justify-between items-center border-b ${isDarkMode ? "border-slate-900" : "border-slate-100"} pb-3`}>
                  <div className="flex items-center gap-2">
                    <img src="https://img.icons8.com/color/96/hacker.png" className="h-6 w-6 shrink-0" alt="Ethical Hacker badge" />
                    <span className="text-xs font-extrabold font-mono tracking-wider bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-400 dark:border dark:border-purple-900 px-2.5 py-0.5 rounded">
                      CEH v12
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">تهاجمی و تست نفوذ</span>
                </div>

                <div className="space-y-4">
                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400 block mb-1">۱. شناسایی پسیو و اکتیو</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      پسیو به هیچ عنوان با سیستم هدف گره نمی‌خورد و ردپایی نمی‌گذارد (مانند Shodan، موتور‌های وب). اکتیو ردپا به جای می‌گذارد و مستقیم با پورت‌ها گفتگو می‌کند (اسکن کامل با Nmap). Half-Open اسکن با متد SYN از بستن کامل دست جلوگیری می‌کند.
                    </p>
                  </div>

                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400 block mb-1">۲. عارضه SQL Injection</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      تزریق دستورات دیتابیس در فیلدهای وب. مدل <b>In-Band:</b> یعنی برگرداندن مستقیم نتایج هجوم در صفحه وب (یا خطای SQL). مدل <b>Blind:</b> هیچ خطایی نمایش نمی‌دهد و مهاجم باید از تاخیر‌های پردازشی با پاسخ‌های شرطی (Time-Based) اقدام به بیرون کشیدن کاراکتر فیلدها کند.
                    </p>
                  </div>

                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400 block mb-1">۳. دور زدن نادیدنی فایروال</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      تکنیک Fragmentation ترافیک مخرب را به تکه‌های پکت خرد می‌کند. سیستم‌های فایروال قدیمی که فاقد توان تجمیع یا زمان پاسخ طولانی هستند، تکه‌ها را بی‌خطر می‌بینند تا در سرور هدف سرهم شده و کار خود را انجام دهد.
                    </p>
                  </div>
                </div>
              </div>

              {/* Box 3: SOC Analyst Summary */}
              <div className={`border ${isDarkMode ? "border-slate-850 bg-[#0F1115]" : "border-slate-201 bg-white shadow-sm"} rounded-xl p-5 space-y-4`}>
                <div className={`flex justify-between items-center border-b ${isDarkMode ? "border-slate-900" : "border-slate-100"} pb-3`}>
                  <div className="flex items-center gap-2">
                    <img src="https://img.icons8.com/fluency/96/radar.png" className="h-6 w-6 shrink-0" alt="SOC Analyst Radar badge" />
                    <span className="text-xs font-extrabold font-mono tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 dark:border dark:border-emerald-900 px-2.5 py-0.5 rounded">
                      SOC ANALYST
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">پایش و دفاع سایبری</span>
                </div>

                <div className="space-y-4">
                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">۱. فیلترینگ و تریاژ هشدارها</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      <b>True Positive:</b> یک هشدار امنیتی که واقعاً نشان‌دهنده فعالیت هک یا خطر واقعی روی شبکه است. <br/>
                      <b>False Positive:</b> رویدادهای سالم که به دلیل کدنویسی یا الگوهای نامناسب به اشتباه به عنوان حمله سکیوریتی لاگ می‌شوند. تریاژ کار تفکیک ترجیحی این دو است.
                    </p>
                  </div>

                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">۲. آنالیز آی‌دی‌های رویداد ویندوز</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      <b>Event ID 4624:</b> نشان‌دهنده ورود موفق یوزر به سیستم است. <br/>
                      <b>Event ID 4625:</b> نشان‌دهنده تلاش‌های ناموفق (پسورد نامعتبر یا بروت‌فورس) است. پایش جهش‌های نامتعارف ملاک پاسخ به حادثه است.
                    </p>
                  </div>

                  <div className={`${isDarkMode ? "bg-slate-950/50 border-slate-900" : "bg-slate-50 border-slate-200/50"} p-3 rounded-lg border`}>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">۳. پلی‌بوک مبارزه با باج‌افزار</span>
                    <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} leading-relaxed font-normal`}>
                      مهار صدمات (Containment) با جداسازی فیزیکی و منطقی سیستم آسیب‌دیده حاصل می‌شود تا باج‌افزار حرکات موازی (Lateral Movement) در سازمان پیش نبرد. غیرفعال‌سازی سریع اکانت‌ها و بکاپ فیزیکی آفلاین بسیار حیاتی است.
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </motion.div>
        )}

      </main>

      {/* FOOTER */}
      <footer className={`mt-12 border-t ${isDarkMode ? "border-slate-900" : "border-slate-200"} pt-6 text-center text-slate-500 text-xs`}>
        <p className="font-sans font-light text-[11px] leading-relaxed">
          طراحی شده بر اساس سرفصل‌های رسمی آزمون‌های بین‌المللی CompTIA Security+ SY0-701، EC-Council CEH v12 و پوزیشن کارشناس تحلیلگر مرکز عملیات امنیت (SOC).
        </p>
        <p className="font-mono mt-2 text-[10px] text-[#4A4F59] uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
          <img src="https://img.icons8.com/fluency/48/checked.png" className="h-4.5 w-4.5" alt="Green Shield Tick" />
          CYBERSECURITY PREP ACADEMY © 2026 - 100% Deterministic Local Evaluation Engine
        </p>
      </footer>

    </div>
  );
}
