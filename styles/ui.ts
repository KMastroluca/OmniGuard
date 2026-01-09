
import { theme } from '../theme';

/**
 * OmniGuard Style Manifest
 * Centralized utility class definitions for a clean component-logic separation.
 */

export const CommonStyles = {
  transition: "transition-all duration-300 ease-in-out",
  flexCenter: "flex items-center justify-center",
  flexBetween: "flex items-center justify-between",
  scrollbar: "custom-scrollbar",
};

export const LayoutStyles = {
  root: "og-layout",
  sidebar: "og-sidebar",
  main: "flex-1 h-screen overflow-y-auto relative bg-slate-50",
  header: "og-header",
  content: "p-8 max-w-[1400px] mx-auto",
  notificationContainer: "fixed top-8 right-8 z-[999] flex flex-col space-y-4 pointer-events-none",
};

export const TypographyStyles = {
  h1: "text-2xl font-black text-slate-900 tracking-tight",
  h2: "text-xl font-bold text-slate-900",
  h3: "text-sm font-black text-slate-900 uppercase tracking-widest",
  body: "text-sm text-slate-500 leading-relaxed",
  caption: "text-[10px] font-black uppercase tracking-widest text-slate-400",
  mono: "font-mono text-[11px] leading-relaxed",
};

export const CardStyles = {
  wrapper: "og-card bg-white",
  title: "og-card-title",
  interactive: "og-card cursor-pointer group hover:border-blue-500",
  statIcon: "w-10 h-10 rounded-xl flex items-center justify-center shadow-sm",
  statLabel: "text-sm text-slate-500 font-medium",
  statValue: "text-2xl font-black text-slate-900 mt-1",
};

export const TabStyles = {
  container: "flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-sm",
  button: (active: boolean) => `px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${
    active ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
  }`,
};

export const TerminalStyles = {
  wrapper: "og-terminal flex flex-col",
  header: "og-terminal-header",
  body: "og-terminal-body flex-1 font-mono text-xs overflow-y-auto",
  inputArea: "bg-slate-950 p-6 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden group",
  prompt: "text-blue-500 font-bold font-mono text-sm shrink-0",
  input: "flex-1 bg-transparent border-none outline-none text-emerald-400 font-mono text-sm placeholder:text-slate-800",
};

export const ModalStyles = {
  overlay: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300",
  container: "bg-white w-full max-w-6xl h-full max-h-[95vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col scale-100 animate-in zoom-in duration-300 relative text-slate-900",
  header: "bg-slate-900 px-8 py-6 flex items-center justify-between text-white z-10 shrink-0",
  content: "flex-1 overflow-y-auto p-8 bg-slate-50",
  section: "space-y-6",
};

export const FormStyles = {
  input: "og-input",
  button: (variant: 'primary' | 'secondary' | 'danger') => `og-btn og-btn-${variant}`,
  label: "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5",
};

export const DashboardStyles = {
  wrapper: "space-y-6 animate-in fade-in duration-500",
  statsGrid: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6",
  analyticsGrid: "grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in zoom-in duration-300",
};
