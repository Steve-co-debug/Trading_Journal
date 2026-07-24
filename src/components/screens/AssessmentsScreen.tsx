import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BadgeCheck,
  Brain,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  CircleAlert,
  Crown,
  Download,
  Flame,
  HeartPulse,
  PiggyBank,
  Printer,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react';
import { cn } from '../../lib/utils';

type BinaryAnswer = 'yes' | 'no' | null;
type ScaleAnswer = 1 | 2 | 3 | 4 | 5 | null;

type BinaryQuestion = { id: number; text: string };
type ScaleQuestion = { id: number; text: string };
type ChoiceOption = { label: string; score: number };
type ChoiceQuestion = { id: number; text: string; options: ChoiceOption[] };

const STORAGE_KEY = 'ptu_assessments_v1';

type AssessmentSnapshot = {
  assessmentOne: Record<number, BinaryAnswer>;
  psychology: Record<number, ScaleAnswer>;
  gambler: Record<number, string>;
  mindset: Record<number, BinaryAnswer>;
  wealth: WealthState;
  savedAt: string;
};

function readAssessmentSnapshot(): AssessmentSnapshot | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    return JSON.parse(raw) as AssessmentSnapshot;
  } catch {
    return null;
  }
}

function saveAssessmentSnapshot(snapshot: AssessmentSnapshot) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage errors so the screen still works in private mode.
  }
}

const makeBinaryState = (questions: BinaryQuestion[]) =>
  Object.fromEntries(questions.map((question) => [question.id, null])) as Record<number, BinaryAnswer>;

const makeScaleState = (questions: ScaleQuestion[]) =>
  Object.fromEntries(questions.map((question) => [question.id, null])) as Record<number, ScaleAnswer>;

const binaryQuestionsOne: BinaryQuestion[] = [
  { id: 1, text: 'Do you consistently protect your capital before thinking about making profits?' },
  { id: 2, text: 'Do you follow your trading plan even when emotions tell you to do something different?' },
  { id: 3, text: 'Do you accept losing trades without revenge trading or becoming emotional?' },
  { id: 4, text: 'Do you keep a detailed trading journal and regularly review your trades?' },
  { id: 5, text: 'Do you patiently wait for high-quality trading setups instead of forcing trades?' },
  { id: 6, text: 'Do you take full responsibility for your trading results instead of blaming the market, broker, or news?' },
  { id: 7, text: 'Do you continuously study and improve your trading knowledge, even when you are profitable?' },
  { id: 8, text: 'Do you focus on long-term consistency instead of trying to get rich quickly?' },
  { id: 9, text: 'Do you remain emotionally disciplined after both winning and losing trades?' },
  { id: 10, text: 'Do you enjoy following your trading process more than simply chasing profits?' },
];

const psychologySections: { title: string; questions: ScaleQuestion[] }[] = [
  {
    title: 'Discipline',
    questions: [
      { id: 1, text: 'I only take trades that meet all my trading rules.' },
      { id: 2, text: 'I always use a Stop Loss.' },
      { id: 3, text: 'I follow my trading plan even after losing trades.' },
      { id: 4, text: 'I avoid overtrading.' },
      { id: 5, text: 'I patiently wait for quality setups.' },
    ],
  },
  {
    title: 'Emotional Control',
    questions: [
      { id: 6, text: 'I remain calm during losing streaks.' },
      { id: 7, text: 'I do not revenge trade after a loss.' },
      { id: 8, text: 'I do not let greed influence my decisions.' },
      { id: 9, text: 'I accept losses as part of trading.' },
      { id: 10, text: 'I avoid FOMO (Fear of Missing Out).' },
    ],
  },
  {
    title: 'Risk Management',
    questions: [
      { id: 11, text: 'I risk the same percentage on every trade.' },
      { id: 12, text: 'I never remove my Stop Loss.' },
      { id: 13, text: 'I do not increase my lot size after losses.' },
      { id: 14, text: 'I do not risk money I cannot afford to lose.' },
      { id: 15, text: 'I prioritize protecting capital over making money.' },
    ],
  },
  {
    title: 'Consistency',
    questions: [
      { id: 16, text: 'I journal every trade I take.' },
      { id: 17, text: 'I review my mistakes regularly.' },
      { id: 18, text: 'I continue studying even after profitable weeks.' },
      { id: 19, text: 'I stick to one strategy instead of constantly changing systems.' },
      { id: 20, text: 'I believe consistency is more important than quick profits.' },
    ],
  },
  {
    title: 'Mindset',
    questions: [
      { id: 21, text: 'I take full responsibility for my trading results.' },
      { id: 22, text: 'I do not blame the market, broker, or news for my mistakes.' },
      { id: 23, text: 'I can end a trading day after reaching my daily loss limit.' },
      { id: 24, text: 'I do not need to trade every day to feel productive.' },
      { id: 25, text: 'I enjoy following my process more than chasing profits.' },
    ],
  },
];

const gamblerQuestions: ChoiceQuestion[] = [
  {
    id: 1,
    text: 'Before entering a trade, did I have a written trading plan?',
    options: [
      { label: 'Always', score: 0 },
      { label: 'Often', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Never', score: 3 },
    ],
  },
  {
    id: 2,
    text: 'Did I know my Stop Loss before entering every trade?',
    options: [
      { label: 'Always', score: 0 },
      { label: 'Often', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Never', score: 3 },
    ],
  },
  {
    id: 3,
    text: 'Did every trade meet my strategy’s rules?',
    options: [
      { label: 'Yes', score: 0 },
      { label: 'Most', score: 1 },
      { label: 'Some', score: 2 },
      { label: 'None', score: 3 },
    ],
  },
  {
    id: 4,
    text: 'After losing a trade, did I immediately look for another trade to recover the loss?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Rarely', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 5,
    text: 'Did I increase my lot size after losing?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Once', score: 1 },
      { label: 'A Few Times', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 6,
    text: 'Have I ever entered a trade because I felt lucky?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Rarely', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 7,
    text: 'Did FOMO cause me to enter trades?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Rarely', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 8,
    text: 'Did I move my Stop Loss further away?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Once', score: 1 },
      { label: 'Several Times', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 9,
    text: 'Did I remove my Stop Loss completely?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Once', score: 1 },
      { label: 'Several Times', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 10,
    text: 'Did I overtrade because I was bored?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Rarely', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 11,
    text: 'Did I trade outside my planned session?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Rarely', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 12,
    text: 'Did I risk more than my trading plan allowed?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Once', score: 1 },
      { label: 'Several Times', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 13,
    text: 'Did I risk money meant for essential expenses?',
    options: [
      { label: 'No', score: 0 },
      { label: 'Once', score: 1 },
      { label: 'More Than Once', score: 3 },
    ],
  },
  {
    id: 14,
    text: 'Did I borrow money to trade?',
    options: [
      { label: 'No', score: 0 },
      { label: 'Yes', score: 3 },
    ],
  },
  {
    id: 15,
    text: 'After making profits, did I save or invest part of them?',
    options: [
      { label: 'Always', score: 0 },
      { label: 'Often', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Never', score: 3 },
    ],
  },
  {
    id: 16,
    text: 'Do I believe one big trade will change my life?',
    options: [
      { label: 'Strongly Disagree', score: 0 },
      { label: 'Disagree', score: 1 },
      { label: 'Agree', score: 2 },
      { label: 'Strongly Agree', score: 3 },
    ],
  },
  {
    id: 17,
    text: 'Do I accept losses as part of trading?',
    options: [
      { label: 'Always', score: 0 },
      { label: 'Usually', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Never', score: 3 },
    ],
  },
  {
    id: 18,
    text: 'Do I keep a trading journal?',
    options: [
      { label: 'Every Trade', score: 0 },
      { label: 'Weekly', score: 1 },
      { label: 'Occasionally', score: 2 },
      { label: 'Never', score: 3 },
    ],
  },
  {
    id: 19,
    text: 'Have I broken my own trading rules this month?',
    options: [
      { label: 'No', score: 0 },
      { label: 'Once', score: 1 },
      { label: 'A Few Times', score: 2 },
      { label: 'Frequently', score: 3 },
    ],
  },
  {
    id: 20,
    text: 'Would I take this same trade if someone I respect was watching?',
    options: [
      { label: 'Yes', score: 0 },
      { label: 'Probably', score: 1 },
      { label: 'Probably Not', score: 2 },
      { label: 'No', score: 3 },
    ],
  },
];

const mindsetQuestions: BinaryQuestion[] = [
  { id: 1, text: 'Would I still take this trade if I had to explain it to my mentor before entering?' },
  { id: 2, text: 'Would I proudly add this trade to my trading journal?' },
  { id: 3, text: 'Could I explain this trade without saying “I just had a feeling”?' },
  { id: 4, text: 'If this trade loses, will I still believe it was the right decision?' },
  { id: 5, text: 'Would I recommend this trade to a family member knowing they could lose money?' },
  { id: 6, text: 'Am I following my trading plan or my emotions?' },
  { id: 7, text: 'If this setup belonged to someone else, would I still think it is a good trade?' },
  { id: 8, text: 'Am I trading because I see an opportunity or because I want excitement?' },
  { id: 9, text: 'If I could not increase my lot size, would I still take this trade?' },
  { id: 10, text: 'Would I take this trade if nobody would ever see the result?' },
  { id: 11, text: 'Am I trying to make money or recover money?' },
  { id: 12, text: 'If my last trade had been a winner, would I still enter this one?' },
  { id: 13, text: 'Am I entering because I am patient or because I fear missing out?' },
  { id: 14, text: 'Would I still take this trade if I had already reached my daily profit target?' },
  { id: 15, text: 'Am I chasing the market or letting the market come to me?' },
  { id: 16, text: 'If this trade loses, will I regret the amount I risked more than the loss itself?' },
  { id: 17, text: 'Can I comfortably accept this loss before clicking Buy or Sell?' },
  { id: 18, text: 'Is my Stop Loss protecting my account or my ego?' },
  { id: 19, text: 'Am I risking money I can truly afford to lose?' },
  { id: 20, text: 'Would I still take this trade if I had to leave the charts immediately after entry?' },
  { id: 21, text: 'Would a hedge fund manager approve of this trade?' },
  { id: 22, text: 'Does this trade fit my edge or my hope?' },
  { id: 23, text: 'Am I trading probabilities or predictions?' },
  { id: 24, text: 'If I repeated this decision 100 times, would I expect to be profitable?' },
  { id: 25, text: 'Am I trying to be right or trying to be profitable?' },
  { id: 26, text: 'Am I respecting my own rules or negotiating with them?' },
  { id: 27, text: 'If someone copied every trade I took this month, would I be proud?' },
  { id: 28, text: 'Am I acting like a business owner or a casino customer?' },
  { id: 29, text: 'Is this trade based on evidence or excitement?' },
  { id: 30, text: 'When I look back next month, will I admire this decision even if it loses?' },
  { id: 31, text: 'If this trade became a PTU case study tomorrow, would I be proud for students to learn from it?' },
];

type WealthState = {
  month: string;
  studentName: string;
  startingBalance: string;
  endingBalance: string;
  madeProfit: BinaryAnswer;
  tradingAccount: string;
  emergencyFund: string;
  longTermInvestments: string;
  businessInvestment: string;
  educationSkills: string;
  familyPersonalNeeds: string;
  savings: string;
  givingCharity: string;
  other: string;
  investedProfits: BinaryAnswer;
  investmentType: string;
  investmentReason: string;
  reinvestmentPercent: string;
  reinvestmentReason: string;
  generatedIncome: BinaryAnswer;
  generatedIncomeAmount: string;
  newAsset: string;
  unnecessaryPurchases: BinaryAnswer;
  stayedWithinBudget: BinaryAnswer;
  savedBeforeSpending: BinaryAnswer;
  smartestDecision: string;
  financialMistake: string;
  nextAsset: string;
  nextMonthInvestmentPercent: string;
  primaryObjective: string;
};

const wealthOptions = [
  'Stock Market',
  'ETFs',
  'Real Estate',
  'Farming',
  'Business',
  'Gold/Silver',
  'Retirement Fund',
  'Money Market Fund',
  'Fixed Deposit',
  'Other',
];

const wealthInitialState: WealthState = {
  month: '',
  studentName: '',
  startingBalance: '',
  endingBalance: '',
  madeProfit: null,
  tradingAccount: '0',
  emergencyFund: '0',
  longTermInvestments: '0',
  businessInvestment: '0',
  educationSkills: '0',
  familyPersonalNeeds: '0',
  savings: '0',
  givingCharity: '0',
  other: '0',
  investedProfits: null,
  investmentType: '',
  investmentReason: '',
  reinvestmentPercent: '',
  reinvestmentReason: '',
  generatedIncome: null,
  generatedIncomeAmount: '',
  newAsset: '',
  unnecessaryPurchases: null,
  stayedWithinBudget: null,
  savedBeforeSpending: null,
  smartestDecision: '',
  financialMistake: '',
  nextAsset: '',
  nextMonthInvestmentPercent: '',
  primaryObjective: '',
};

function mergeWealthState(partial?: Partial<WealthState> | null): WealthState {
  return {
    ...wealthInitialState,
    ...(partial ?? {}),
  };
}

export default function AssessmentsScreen() {
  const savedSnapshot = readAssessmentSnapshot();
  const [assessmentOne, setAssessmentOne] = useState<Record<number, BinaryAnswer>>(() => savedSnapshot?.assessmentOne ?? makeBinaryState(binaryQuestionsOne));
  const [psychology, setPsychology] = useState<Record<number, ScaleAnswer>>(() => savedSnapshot?.psychology ?? makeScaleState(psychologySections.flatMap((section) => section.questions)));
  const [gambler, setGambler] = useState<Record<number, string>>(() => savedSnapshot?.gambler ?? {});
  const [mindset, setMindset] = useState<Record<number, BinaryAnswer>>(() => savedSnapshot?.mindset ?? makeBinaryState(mindsetQuestions));
  const [wealth, setWealth] = useState<WealthState>(() => mergeWealthState(savedSnapshot?.wealth));
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(() => savedSnapshot?.savedAt ? new Date(savedSnapshot.savedAt) : null);

  const overallReadiness = useMemo(() => {
    const assessmentOneScore = binaryQuestionsOne.filter((question) => assessmentOne[question.id] === 'yes').length / binaryQuestionsOne.length;

    const psychologyScore = psychologySections
      .flatMap((section) => section.questions)
      .reduce((total, question) => total + (psychology[question.id] ?? 0), 0) / 125;

    const gamblerScore = gamblerQuestions.reduce((total, question) => {
      const selectedLabel = gambler[question.id];
      const selected = question.options.find((option) => option.label === selectedLabel);
      return total + (selected?.score ?? 0);
    }, 0);
    const gamblerReadiness = 1 - gamblerScore / 60;

    const mindsetScore = mindsetQuestions.filter((question) => mindset[question.id] === 'yes').length / mindsetQuestions.length;

    const average = (assessmentOneScore + psychologyScore + gamblerReadiness + mindsetScore) / 4;
    return Math.round(Math.max(0, Math.min(100, average * 100)));
  }, [assessmentOne, psychology, gambler, mindset]);

  const assessmentOneScore = useMemo(() => {
    const score = binaryQuestionsOne.filter((question) => assessmentOne[question.id] === 'yes').length;
    const percent = Math.round((score / binaryQuestionsOne.length) * 100);
    const label = score >= 9 ? 'Excellent Potential' : score >= 7 ? 'Strong Potential' : score >= 5 ? 'Developing Trader' : score >= 3 ? 'Needs Significant Improvement' : 'High Risk of Failure';
    return { score, percent, label };
  }, [assessmentOne]);

  const psychologyScore = useMemo(() => {
    const score = psychologySections
      .flatMap((section) => section.questions)
      .reduce((total, question) => total + (psychology[question.id] ?? 0), 0);

    const label = score >= 105 ? 'Elite Psychology' : score >= 85 ? 'Strong Psychology' : score >= 65 ? 'Developing Psychology' : score >= 45 ? 'Weak Psychology' : 'High-Risk Trading Behavior';
    return { score, percent: Math.round((score / 125) * 100), label };
  }, [psychology]);

  const gamblerScore = useMemo(() => {
    const score = gamblerQuestions.reduce((total, question) => {
      const selectedLabel = gambler[question.id];
      const selected = question.options.find((option) => option.label === selectedLabel);
      return total + (selected?.score ?? 0);
    }, 0);

    const label = score <= 10 ? 'Disciplined Trader' : score <= 20 ? 'Developing Trader' : score <= 35 ? 'High-Risk Trading Habits' : 'Gambling Behaviours Are Dominating Your Trading';
    return { score, label };
  }, [gambler]);

  const mindsetScore = useMemo(() => {
    const score = mindsetQuestions.filter((question) => mindset[question.id] === 'yes').length;
    const ratio = Math.round((score / mindsetQuestions.length) * 100);
    const label = score >= 27 ? 'Elite Professional Mindset' : score >= 20 ? 'Strong Professional Habits' : score >= 12 ? 'Developing Mindset' : 'High-Risk Responses';
    return { score, ratio, label };
  }, [mindset]);

  const totalAllocation = useMemo(() => {
    const entries = [
      wealth.tradingAccount,
      wealth.emergencyFund,
      wealth.longTermInvestments,
      wealth.businessInvestment,
      wealth.educationSkills,
      wealth.familyPersonalNeeds,
      wealth.savings,
      wealth.givingCharity,
      wealth.other,
    ];

    return entries.reduce((total, value) => total + (Number(value) || 0), 0);
  }, [wealth]);

  const wealthScore = useMemo(() => {
    const allocationPerfect = totalAllocation === 100;
    const profitAware = wealth.madeProfit === 'yes' ? 1 : 0;
    const invested = wealth.investedProfits === 'yes' ? 1 : 0;
    const budget = wealth.stayedWithinBudget === 'yes' ? 1 : 0;
    const saved = wealth.savedBeforeSpending === 'yes' ? 1 : 0;
    const unnecessary = wealth.unnecessaryPurchases === 'no' ? 1 : 0;
    const planning = wealth.primaryObjective.trim() ? 1 : 0;

    const score = [allocationPerfect, profitAware, invested, budget, saved, unnecessary, planning].reduce((total, value) => total + value, 0);
    const percent = Math.round((score / 7) * 100);

    return { score, percent, allocationPerfect };
  }, [wealth, totalAllocation]);

  useEffect(() => {
    const snapshot: AssessmentSnapshot = {
      assessmentOne,
      psychology,
      gambler,
      mindset,
      wealth,
      savedAt: new Date().toISOString(),
    };

    saveAssessmentSnapshot(snapshot);
    setLastSavedAt(new Date(snapshot.savedAt));
  }, [assessmentOne, psychology, gambler, mindset, wealth]);

  const exportPayload = useMemo(() => ({
    savedAt: lastSavedAt?.toISOString() ?? new Date().toISOString(),
    summary: {
      overallReadiness,
      assessmentOne: assessmentOneScore,
      psychology: psychologyScore,
      gambler: gamblerScore,
      mindset: mindsetScore,
      wealth: {
        score: wealthScore.score,
        percent: wealthScore.percent,
        allocationTotal: totalAllocation,
      },
    },
    answers: {
      assessmentOne,
      psychology,
      gambler,
      mindset,
      wealth,
    },
  }), [assessmentOne, assessmentOneScore, gambler, gamblerScore, lastSavedAt, mindset, mindsetScore, overallReadiness, psychology, psychologyScore, totalAllocation, wealth, wealthScore]);

  const handleExport = () => {
    if (typeof window === 'undefined') return;

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `ptu_assessments_${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    window.print();
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.15),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(234,179,8,0.12),_transparent_35%),linear-gradient(to_bottom,_rgba(255,255,255,0.7),_transparent)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(234,179,8,0.10),_transparent_35%),linear-gradient(to_bottom,_rgba(9,9,11,0.9),_transparent)] pointer-events-none" />

      <div className="assessment-no-print relative p-6 space-y-8 max-w-6xl mx-auto pb-40">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_360px]">
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-2">
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">Assessments</h1>
                <p className="max-w-2xl text-sm md:text-base text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Complete the full PTU self-evaluation stack, review your habits honestly, and see where your trading psychology and money management stand today.
                </p>
              </div>
              <div className="flex flex-col items-start gap-3 self-start">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/80 dark:bg-zinc-900/80 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-zinc-400 ring-1 ring-black/5 dark:ring-white/5 backdrop-blur-sm">
                  <Sparkles size={12} /> Live self-check
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-slate-950/15 transition-transform active:scale-95"
                  >
                    <Download size={12} /> Export JSON
                  </button>
                  <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-600/20 transition-transform active:scale-95"
                  >
                    <Printer size={12} /> Print / PDF
                  </button>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20">
                  <CheckCircle2 size={12} /> Saved locally {lastSavedAt ? `• ${lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={BadgeCheck} label="Overall Readiness" value={`${overallReadiness}%`} accent="blue" />
              <StatCard icon={Target} label="Binary Check" value={`${assessmentOneScore.score}/10`} accent="emerald" />
              <StatCard icon={Brain} label="Psychology" value={`${psychologyScore.score}/125`} accent="amber" />
              <StatCard icon={PiggyBank} label="Wealth Score" value={`${wealthScore.score}/7`} accent="violet" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <JumpPill href="#self-assessment" icon={ClipboardCheck} label="Make It In Trading" />
              <JumpPill href="#psychology" icon={HeartPulse} label="Psychology" />
              <JumpPill href="#gambler" icon={Flame} label="Trader or Gambler" />
              <JumpPill href="#wealth" icon={Wallet} label="Profit Allocation" />
            </div>
          </div>

          <div className="sticky top-6 space-y-4 self-start rounded-[36px] bg-white/85 dark:bg-zinc-900/85 p-6 shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.04] backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-zinc-500">Snapshot</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 dark:text-white">Your current score</h2>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Crown size={22} />
              </div>
            </div>

            <div className="rounded-[28px] bg-slate-950 text-white p-6 overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.15),_transparent_35%)]" />
              <div className="relative space-y-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.22em] text-white/50">Readiness Meter</p>
                    <p className="mt-1 text-4xl font-black tracking-tight">{overallReadiness}%</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/70">
                    Update as you answer
                  </div>
                </div>

                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-400 via-amber-300 to-emerald-400 transition-all duration-500" style={{ width: `${overallReadiness}%` }} />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <MiniMetric label="Binary" value={assessmentOneScore.label} />
                  <MiniMetric label="Psychology" value={psychologyScore.label} />
                  <MiniMetric label="Trader Type" value={gamblerScore.label} />
                  <MiniMetric label="Mindset" value={mindsetScore.label} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <ReferenceRow icon={BookOpen} title="Use every answer honestly" text="The page works best when you treat it like a live audit, not a pass/fail exam." />
              <ReferenceRow icon={ShieldCheck} title="Protect capital first" text="Your score matters less than whether your habits reduce risk and emotional damage." />
              <ReferenceRow icon={CheckCircle2} title="Review the guide below" text="The final section turns the instructor guide into clear improvement actions." />
            </div>
          </div>
        </div>

        <AssessmentPanel id="self-assessment" title="Can You Make It In Trading?" subtitle="10 yes/no checks for discipline, patience, and emotional control." accent="blue">
          <div className="grid gap-4">
            {binaryQuestionsOne.map((question) => (
              <BinaryQuestionRow
                key={question.id}
                number={question.id}
                text={question.text}
                value={assessmentOne[question.id]}
                onChange={(value) => setAssessmentOne((current) => ({ ...current, [question.id]: value }))}
              />
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center rounded-[28px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Result</p>
              <h3 className="mt-1 text-xl font-black text-slate-900 dark:text-white">{assessmentOneScore.label}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">You answered {assessmentOneScore.score} out of 10 in the ideal direction.</p>
            </div>
            <ScoreBadge value={`${assessmentOneScore.percent}%`} tone={assessmentOneScore.percent >= 80 ? 'emerald' : assessmentOneScore.percent >= 60 ? 'amber' : 'rose'} />
          </div>
        </AssessmentPanel>

        <AssessmentPanel id="psychology" title="Trading Psychology Self-Assessment" subtitle="25 statements scored from 1 to 5 across discipline, control, risk, consistency, and mindset." accent="amber">
          <div className="space-y-6">
            {psychologySections.map((section) => (
              <div key={section.title} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-zinc-500">{section.title}</h3>
                  <div className="h-px flex-1 bg-slate-100 dark:bg-zinc-800" />
                </div>
                <div className="grid gap-4">
                  {section.questions.map((question) => (
                    <ScaleQuestionRow
                      key={question.id}
                      number={question.id}
                      text={question.text}
                      value={psychology[question.id]}
                      onChange={(value) => setPsychology((current) => ({ ...current, [question.id]: value }))}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center rounded-[28px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Score</p>
              <h3 className="mt-1 text-xl font-black text-slate-900 dark:text-white">{psychologyScore.label}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Total: {psychologyScore.score} out of 125.</p>
            </div>
            <ScoreBadge value={`${psychologyScore.percent}%`} tone={psychologyScore.percent >= 84 ? 'emerald' : psychologyScore.percent >= 68 ? 'amber' : 'rose'} />
          </div>
        </AssessmentPanel>

        <AssessmentPanel id="gambler" title="Trader or Gambler?" subtitle="20 mixed questions with best-to-worst answers scored from 0 to 3." accent="rose">
          <div className="grid gap-4">
            {gamblerQuestions.map((question) => (
              <ChoiceQuestionRow
                key={question.id}
                number={question.id}
                text={question.text}
                value={gambler[question.id] ?? null}
                options={question.options}
                onChange={(value) => setGambler((current) => ({ ...current, [question.id]: value }))}
              />
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center rounded-[28px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Classification</p>
              <h3 className="mt-1 text-xl font-black text-slate-900 dark:text-white">{gamblerScore.label}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Lower scores are better here. Current score: {gamblerScore.score} out of 60.</p>
            </div>
            <ScoreBadge value={`${Math.max(0, 100 - Math.round((gamblerScore.score / 60) * 100))}%`} tone={gamblerScore.score <= 10 ? 'emerald' : gamblerScore.score <= 20 ? 'amber' : 'rose'} />
          </div>
        </AssessmentPanel>

        <AssessmentPanel id="mindset" title="Professional Trader Mindset Self-Assessment" subtitle="31 reflective checks to measure decision quality, confidence, and professionalism." accent="emerald">
          <div className="space-y-6">
            <QuestionCluster title="Decision Filters" questions={mindsetQuestions.slice(0, 8)} valueMap={mindset} onChange={setMindset} />
            <QuestionCluster title="Risk and Emotional Control" questions={mindsetQuestions.slice(8, 18)} valueMap={mindset} onChange={setMindset} />
            <QuestionCluster title="Probability Thinking" questions={mindsetQuestions.slice(18, 26)} valueMap={mindset} onChange={setMindset} />
            <QuestionCluster title="Professional Identity" questions={mindsetQuestions.slice(26, 31)} valueMap={mindset} onChange={setMindset} />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center rounded-[28px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Mindset quality</p>
              <h3 className="mt-1 text-xl font-black text-slate-900 dark:text-white">{mindsetScore.label}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">You answered {mindsetScore.score} out of 31 in the healthiest direction.</p>
            </div>
            <ScoreBadge value={`${mindsetScore.ratio}%`} tone={mindsetScore.ratio >= 85 ? 'emerald' : mindsetScore.ratio >= 65 ? 'amber' : 'rose'} />
          </div>
        </AssessmentPanel>

        <AssessmentPanel id="wealth" title="Monthly Profit Allocation & Wealth Building Questionnaire" subtitle="Track how you distribute profits, reinvest, save, and build assets over time." accent="violet">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label="Month" value={wealth.month} onChange={(value) => setWealth((current) => ({ ...current, month: value }))} placeholder="July 2026" />
                <TextField label="Student Name" value={wealth.studentName} onChange={(value) => setWealth((current) => ({ ...current, studentName: value }))} placeholder="Your name" />
                <TextField label="Starting Trading Balance" value={wealth.startingBalance} onChange={(value) => setWealth((current) => ({ ...current, startingBalance: value }))} placeholder="$0.00" />
                <TextField label="Ending Trading Balance" value={wealth.endingBalance} onChange={(value) => setWealth((current) => ({ ...current, endingBalance: value }))} placeholder="$0.00" />
              </div>

              <BinaryQuestionRow
                number={1}
                text="Did you make a profit this month?"
                value={wealth.madeProfit}
                onChange={(value) => setWealth((current) => ({ ...current, madeProfit: value }))}
              />

              <div className="space-y-4 rounded-[30px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Profit allocation</h3>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">Target total: 100% across all buckets.</p>
                  </div>
                  <ScoreBadge value={`${totalAllocation}%`} tone={totalAllocation === 100 ? 'emerald' : totalAllocation < 100 ? 'amber' : 'rose'} />
                </div>

                <div className={cn(
                  'rounded-[24px] p-4 ring-1 transition-colors',
                  totalAllocation === 100
                    ? 'bg-emerald-500/10 ring-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : totalAllocation === 0
                      ? 'bg-slate-100 dark:bg-zinc-900 ring-slate-200 dark:ring-zinc-800 text-slate-500 dark:text-zinc-400'
                      : 'bg-amber-500/10 ring-amber-500/20 text-amber-700 dark:text-amber-300'
                )}>
                  <p className="text-[10px] font-black uppercase tracking-[0.24em]">Allocation summary</p>
                  <p className="mt-2 text-sm font-semibold leading-relaxed">
                    {totalAllocation === 0
                      ? 'Enter your allocation percentages below. The section is blank until the buckets are filled.'
                      : totalAllocation === 100
                        ? 'Your allocation is balanced and totals 100%.'
                        : `Your allocation currently totals ${totalAllocation}%. Adjust the buckets until they reach 100%.`}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <PercentField label="Trading Account" value={wealth.tradingAccount} onChange={(value) => setWealth((current) => ({ ...current, tradingAccount: value }))} />
                  <PercentField label="Emergency Fund" value={wealth.emergencyFund} onChange={(value) => setWealth((current) => ({ ...current, emergencyFund: value }))} />
                  <PercentField label="Long-Term Investments" value={wealth.longTermInvestments} onChange={(value) => setWealth((current) => ({ ...current, longTermInvestments: value }))} />
                  <PercentField label="Business Investment" value={wealth.businessInvestment} onChange={(value) => setWealth((current) => ({ ...current, businessInvestment: value }))} />
                  <PercentField label="Education & Skills" value={wealth.educationSkills} onChange={(value) => setWealth((current) => ({ ...current, educationSkills: value }))} />
                  <PercentField label="Family & Personal Needs" value={wealth.familyPersonalNeeds} onChange={(value) => setWealth((current) => ({ ...current, familyPersonalNeeds: value }))} />
                  <PercentField label="Savings" value={wealth.savings} onChange={(value) => setWealth((current) => ({ ...current, savings: value }))} />
                  <PercentField label="Giving / Charity" value={wealth.givingCharity} onChange={(value) => setWealth((current) => ({ ...current, givingCharity: value }))} />
                  <PercentField label="Other" value={wealth.other} onChange={(value) => setWealth((current) => ({ ...current, other: value }))} />
                </div>
              </div>

              <div className="grid gap-4">
                <BinaryQuestionRow
                  number={3}
                  text="Did you invest part of your profits?"
                  value={wealth.investedProfits}
                  onChange={(value) => setWealth((current) => ({ ...current, investedProfits: value }))}
                />
                <SelectField
                  label="If yes, where?"
                  value={wealth.investmentType}
                  onChange={(value) => setWealth((current) => ({ ...current, investmentType: value }))}
                  options={wealthOptions}
                />
                <TextAreaField label="Why did you choose that investment?" value={wealth.investmentReason} onChange={(value) => setWealth((current) => ({ ...current, investmentReason: value }))} />
                <TextField label="What percentage of profits did you leave in your trading account?" value={wealth.reinvestmentPercent} onChange={(value) => setWealth((current) => ({ ...current, reinvestmentPercent: value }))} placeholder="25%" />
                <TextAreaField label="Why did you choose this amount?" value={wealth.reinvestmentReason} onChange={(value) => setWealth((current) => ({ ...current, reinvestmentReason: value }))} />
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-[30px] bg-slate-950 text-white p-6 space-y-5 overflow-hidden relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.14),_transparent_35%)]" />
                <div className="relative space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.24em] text-white/50">Wealth score</p>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-4xl font-black tracking-tight">{wealthScore.percent}%</p>
                      <p className="text-sm text-white/60">Self-check based on the habits you reported.</p>
                    </div>
                    <ScoreBadge value={`${wealthScore.score}/7`} tone={wealthScore.percent >= 75 ? 'emerald' : wealthScore.percent >= 50 ? 'amber' : 'rose'} />
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-blue-400 to-amber-300 transition-all duration-500" style={{ width: `${wealthScore.percent}%` }} />
                  </div>
                  <p className={cn('text-xs font-black uppercase tracking-[0.2em]', wealthScore.allocationPerfect ? 'text-emerald-300' : 'text-amber-300')}>
                    {wealthScore.allocationPerfect ? 'Allocation totals 100%' : 'Adjust allocation until it totals 100%'}
                  </p>
                </div>
              </div>

              <div className="space-y-4 rounded-[30px] bg-white dark:bg-zinc-900 p-5 ring-1 ring-black/[0.04] dark:ring-white/[0.04] shadow-sm">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Financial discipline</h3>
                <div className="space-y-4">
                  <BinaryQuestionRow number={9} text="Did you spend profits on unnecessary purchases?" value={wealth.unnecessaryPurchases} onChange={(value) => setWealth((current) => ({ ...current, unnecessaryPurchases: value }))} />
                  <BinaryQuestionRow number={10} text="Did you stay within your monthly budget?" value={wealth.stayedWithinBudget} onChange={(value) => setWealth((current) => ({ ...current, stayedWithinBudget: value }))} />
                  <BinaryQuestionRow number={11} text="Did you save before spending?" value={wealth.savedBeforeSpending} onChange={(value) => setWealth((current) => ({ ...current, savedBeforeSpending: value }))} />
                </div>
              </div>

              <div className="space-y-4 rounded-[30px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
                <BinaryQuestionRow number={7} text="Did your investments generate additional income?" value={wealth.generatedIncome} onChange={(value) => setWealth((current) => ({ ...current, generatedIncome: value }))} />
                <TextField label="If yes, approximately how much?" value={wealth.generatedIncomeAmount} onChange={(value) => setWealth((current) => ({ ...current, generatedIncomeAmount: value }))} placeholder="$0.00" />
                <TextField label="What new asset did you acquire this month?" value={wealth.newAsset} onChange={(value) => setWealth((current) => ({ ...current, newAsset: value }))} placeholder="Land, vehicle, equipment..." />
                <TextField label="What asset do you plan to buy or invest in next month?" value={wealth.nextAsset} onChange={(value) => setWealth((current) => ({ ...current, nextAsset: value }))} placeholder="Your next target" />
                <TextField label="What percentage of next month’s profits do you intend to invest?" value={wealth.nextMonthInvestmentPercent} onChange={(value) => setWealth((current) => ({ ...current, nextMonthInvestmentPercent: value }))} placeholder="25%" />
                <TextAreaField label="What was your smartest financial decision this month?" value={wealth.smartestDecision} onChange={(value) => setWealth((current) => ({ ...current, smartestDecision: value }))} />
                <TextAreaField label="What financial mistake did you make?" value={wealth.financialMistake} onChange={(value) => setWealth((current) => ({ ...current, financialMistake: value }))} />
                <TextAreaField label="What is your primary financial objective next month?" value={wealth.primaryObjective} onChange={(value) => setWealth((current) => ({ ...current, primaryObjective: value }))} />
              </div>

            </div>
          </div>
        </AssessmentPanel>

        <AssessmentPanel title="Trading Psychology Solutions Guide" subtitle="Practical fixes drawn from the instructor guide, condensed into quick actions." accent="blue">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <GuideCard title="Discipline" text="Use a written checklist, wait for full setups, and stop after your max trades for the day." />
            <GuideCard title="Emotional Control" text="Reduce size after losing streaks, take breaks after losses, and treat losses like business costs." />
            <GuideCard title="Risk Management" text="Use fixed risk, keep your stop loss in place, and only trade disposable capital." />
            <GuideCard title="Consistency" text="Journal every trade, review mistakes weekly, and master one proven strategy before changing systems." />
            <GuideCard title="Mindset" text="Own every result, stop when your daily limit is hit, and focus on process over profit chasing." />
            <GuideCard title="Key Principle" text="Psychology improves through repeated disciplined actions, not motivation alone." />
          </div>
        </AssessmentPanel>
      </div>

      <div className="print-only px-8 py-10 text-black">
        <PrintableSummary
          overallReadiness={overallReadiness}
          assessmentOneScore={assessmentOneScore}
          psychologyScore={psychologyScore}
          gamblerScore={gamblerScore}
          mindsetScore={mindsetScore}
          wealthScore={wealthScore}
          totalAllocation={totalAllocation}
          wealth={wealth}
          savedAt={lastSavedAt}
        />
      </div>
    </div>
  );
}

function AssessmentPanel({ id, title, subtitle, accent, children }: { id?: string; title: string; subtitle: string; accent: 'blue' | 'amber' | 'rose' | 'emerald' | 'violet'; children: React.ReactNode; }) {
  const accentClass = {
    blue: 'from-blue-500 to-cyan-500',
    amber: 'from-amber-500 to-orange-500',
    rose: 'from-rose-500 to-pink-500',
    emerald: 'from-emerald-500 to-teal-500',
    violet: 'from-violet-500 to-fuchsia-500',
  }[accent];

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="rounded-[40px] bg-white/90 dark:bg-zinc-900/90 p-5 md:p-7 shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.04] backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="space-y-2">
          <div className={cn('h-1.5 w-16 rounded-full bg-gradient-to-r', accentClass)} />
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h2>
          <p className="max-w-3xl text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">{subtitle}</p>
        </div>
        <ChevronRight size={18} className="mt-2 text-slate-300 dark:text-zinc-700" />
      </div>
      {children}
    </motion.section>
  );
}

function BinaryQuestionRow({ number, text, value, onChange }: { number: number; text: string; value: BinaryAnswer; onChange: (value: BinaryAnswer) => void; }) {
  return (
    <div className="rounded-[28px] bg-slate-50 dark:bg-zinc-900/55 p-4 md:p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Question {number}</p>
          <p className="text-sm md:text-base font-semibold text-slate-800 dark:text-zinc-200 leading-relaxed">{text}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <BinaryChip selected={value === 'yes'} tone="emerald" label="Yes" onClick={() => onChange('yes')} />
          <BinaryChip selected={value === 'no'} tone="rose" label="No" onClick={() => onChange('no')} />
        </div>
      </div>
    </div>
  );
}

function ScaleQuestionRow({ number, text, value, onChange }: { number: number; text: string; value: ScaleAnswer; onChange: (value: ScaleAnswer) => void; }) {
  return (
    <div className="rounded-[28px] bg-slate-50 dark:bg-zinc-900/55 p-4 md:p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Question {number}</p>
          <p className="text-sm md:text-base font-semibold text-slate-800 dark:text-zinc-200 leading-relaxed">{text}</p>
        </div>
        <div className="grid grid-cols-5 gap-2 shrink-0">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              onClick={() => onChange(rating as ScaleAnswer)}
              className={cn(
                'w-10 h-10 rounded-2xl text-[10px] font-black transition-all border',
                value === rating
                  ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/20 scale-105'
                  : 'bg-white dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-blue-300 hover:text-blue-600'
              )}
            >
              {rating}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChoiceQuestionRow({ number, text, value, options, onChange }: { number: number; text: string; value: string | null; options: ChoiceOption[]; onChange: (value: string) => void; }) {
  return (
    <div className="rounded-[28px] bg-slate-50 dark:bg-zinc-900/55 p-4 md:p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">Question {number}</p>
          <p className="text-sm md:text-base font-semibold text-slate-800 dark:text-zinc-200 leading-relaxed">{text}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => (
            <button
              key={option.label}
              onClick={() => onChange(option.label)}
              className={cn(
                'rounded-full px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.18em] transition-all border',
                value === option.label
                  ? 'bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950 dark:border-white'
                  : 'bg-white dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuestionCluster({ title, questions, valueMap, onChange }: { title: string; questions: BinaryQuestion[]; valueMap: Record<number, BinaryAnswer>; onChange: React.Dispatch<React.SetStateAction<Record<number, BinaryAnswer>>>; }) {
  return (
    <div className="space-y-4 rounded-[32px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
      <div className="flex items-center gap-3">
        <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
        <h3 className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-zinc-500">{title}</h3>
      </div>
      <div className="grid gap-4">
        {questions.map((question) => (
          <BinaryQuestionRow
            key={question.id}
            number={question.id}
            text={question.text}
            value={valueMap[question.id]}
            onChange={(value) => onChange((current) => ({ ...current, [question.id]: value }))}
          />
        ))}
      </div>
    </div>
  );
}

function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; }) {
  return (
    <label className="space-y-2 block">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[22px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-300 dark:placeholder:text-zinc-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10"
      />
    </label>
  );
}

function PercentField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void; }) {
  return (
    <label className="space-y-2 block">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500">{label}</span>
      <input
        type="number"
        min="0"
        max="100"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-[22px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10"
      />
    </label>
  );
}

function TextAreaField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void; }) {
  return (
    <label className="space-y-2 block">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="w-full rounded-[22px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-300 dark:placeholder:text-zinc-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 resize-none"
      />
    </label>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void; }) {
  return (
    <label className="space-y-2 block">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-[22px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10"
      >
        <option value="">Select an option</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function BinaryChip({ selected, tone, label, onClick }: { selected: boolean; tone: 'emerald' | 'rose'; label: string; onClick: () => void; }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'min-w-16 rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border transition-all',
        selected
          ? tone === 'emerald'
            ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20'
            : 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-500/20'
          : 'bg-white dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
      )}
    >
      {label}
    </button>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent: 'blue' | 'emerald' | 'amber' | 'violet'; }) {
  const accentClasses = {
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  }[accent];

  return (
    <div className="rounded-[30px] bg-white/85 dark:bg-zinc-900/85 p-5 ring-1 ring-black/[0.04] dark:ring-white/[0.04] shadow-sm backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center', accentClasses)}>
          <Icon size={20} />
        </div>
        <ChevronRight size={16} className="text-slate-300 dark:text-zinc-700" />
      </div>
      <p className="mt-4 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string; }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm ring-1 ring-white/10">
      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="mt-1 text-xs font-bold text-white leading-tight">{value}</p>
    </div>
  );
}

function JumpPill({ href, icon: Icon, label }: { href: string; icon: any; label: string; }) {
  return (
    <a
      href={href}
      className="group rounded-[24px] bg-white/85 dark:bg-zinc-900/85 p-4 ring-1 ring-black/[0.04] dark:ring-white/[0.04] shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
            <Icon size={18} />
          </div>
          <span className="text-sm font-bold text-slate-700 dark:text-zinc-200">{label}</span>
        </div>
        <ChevronRight size={14} className="text-slate-300 dark:text-zinc-700 group-hover:translate-x-1 transition-transform" />
      </div>
    </a>
  );
}

function ReferenceRow({ icon: Icon, title, text }: { icon: any; title: string; text: string; }) {
  return (
    <div className="flex items-start gap-4 rounded-[24px] bg-white/80 dark:bg-zinc-950/70 p-4 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
      <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
        <Icon size={18} />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-black text-slate-900 dark:text-white">{title}</p>
        <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

function GuideCard({ title, text }: { title: string; text: string; }) {
  return (
    <div className="rounded-[28px] bg-slate-50 dark:bg-zinc-900/60 p-5 ring-1 ring-black/[0.03] dark:ring-white/[0.04]">
      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-blue-500 mb-2">{title}</p>
      <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">{text}</p>
    </div>
  );
}

function ScoreBadge({ value, tone }: { value: string; tone: 'emerald' | 'amber' | 'rose'; }) {
  const toneClasses = {
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/20',
  }[tone];

  return (
    <div className={cn('inline-flex items-center rounded-full px-4 py-2 text-xs font-black uppercase tracking-[0.22em] ring-1', toneClasses)}>
      {value}
    </div>
  );
}

function PrintableSummary({
  overallReadiness,
  assessmentOneScore,
  psychologyScore,
  gamblerScore,
  mindsetScore,
  wealthScore,
  totalAllocation,
  wealth,
  savedAt,
}: {
  overallReadiness: number;
  assessmentOneScore: { score: number; percent: number; label: string };
  psychologyScore: { score: number; percent: number; label: string };
  gamblerScore: { score: number; label: string };
  mindsetScore: { score: number; ratio: number; label: string };
  wealthScore: { score: number; percent: number; allocationPerfect: boolean };
  totalAllocation: number;
  wealth: WealthState;
  savedAt: Date | null;
}) {
  return (
    <div className="space-y-6 rounded-[32px] border border-black/10 bg-white p-8 shadow-none">
      <div className="space-y-2">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">PTU Assessment Summary</p>
        <h1 className="text-3xl font-black tracking-tight text-black">Trading self-evaluation report</h1>
        <p className="text-sm text-slate-600">Generated locally {savedAt ? `on ${savedAt.toLocaleString()}` : ''}.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <PrintMetric label="Overall Readiness" value={`${overallReadiness}%`} />
        <PrintMetric label="Binary Check" value={`${assessmentOneScore.score}/10`} />
        <PrintMetric label="Psychology" value={`${psychologyScore.score}/125`} />
        <PrintMetric label="Trader Type" value={gamblerScore.label} />
        <PrintMetric label="Mindset" value={`${mindsetScore.score}/31`} />
        <PrintMetric label="Wealth Score" value={`${wealthScore.score}/7`} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <PrintBlock title="Assessment One" text={`${assessmentOneScore.label} (${assessmentOneScore.percent}%)`} />
        <PrintBlock title="Psychology" text={`${psychologyScore.label} (${psychologyScore.percent}%)`} />
        <PrintBlock title="Mindset" text={`${mindsetScore.label} (${mindsetScore.ratio}%)`} />
        <PrintBlock title="Wealth" text={`${wealthScore.percent}% with allocation total ${totalAllocation}%`} />
      </div>

      <div className="space-y-3 rounded-[24px] border border-black/10 p-5">
        <h2 className="text-lg font-black text-black">Wealth inputs</h2>
        <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
          <p><strong>Month:</strong> {wealth.month || 'Not entered'}</p>
          <p><strong>Name:</strong> {wealth.studentName || 'Not entered'}</p>
          <p><strong>Starting balance:</strong> {wealth.startingBalance || 'Not entered'}</p>
          <p><strong>Ending balance:</strong> {wealth.endingBalance || 'Not entered'}</p>
          <p><strong>Profit this month:</strong> {wealth.madeProfit ?? 'Not answered'}</p>
          <p><strong>Invested profits:</strong> {wealth.investedProfits ?? 'Not answered'}</p>
          <p><strong>Allocation total:</strong> {totalAllocation}%</p>
          <p><strong>Next objective:</strong> {wealth.primaryObjective || 'Not entered'}</p>
        </div>
      </div>

      <div className="rounded-[24px] border border-black/10 bg-slate-50 p-5">
        <p className="text-sm font-semibold text-slate-700">
          Protect capital first, follow your plan, and treat your journal as the final proof of discipline.
        </p>
      </div>
    </div>
  );
}

function PrintMetric({ label, value }: { label: string; value: string; }) {
  return (
    <div className="rounded-[20px] border border-black/10 p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-black text-black">{value}</p>
    </div>
  );
}

function PrintBlock({ title, text }: { title: string; text: string; }) {
  return (
    <div className="rounded-[20px] border border-black/10 p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">{title}</p>
      <p className="mt-2 text-sm text-slate-700 leading-relaxed">{text}</p>
    </div>
  );
}
