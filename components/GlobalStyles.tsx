
import React from 'react';
import { theme } from '../theme';

const css = `
  :root {
    --og-void: ${theme.colors.void};
    --og-primary: ${theme.colors.primary};
    --og-primary-hover: ${theme.colors.primaryHover};
    --og-active-blue: ${theme.colors.activeBlue};
    --og-success: ${theme.colors.success};
    --og-bg-main: ${theme.colors.bgMain};
    --og-border: ${theme.colors.border};
    --og-text-muted: ${theme.colors.textMuted};
    --og-white-glass: ${theme.colors.whiteGlass};
  }

  body {
    font-family: 'Inter', sans-serif;
    background-color: ${theme.colors.bgMain};
    color: ${theme.colors.void};
    margin: 0;
    -webkit-font-smoothing: antialiased;
  }

  .og-layout {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  .og-sidebar {
    width: 18rem;
    background-color: ${theme.colors.void};
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    z-index: 50;
    transition: ${theme.transition};
  }

  .og-sidebar-header {
    padding: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .og-sidebar-nav {
    flex: 1;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    overflow-y: auto;
  }

  .og-nav-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: ${theme.borderRadius.md};
    color: ${theme.colors.textMuted};
    font-size: 0.875rem;
    font-weight: 500;
    transition: ${theme.transition};
    text-align: left;
    width: 100%;
    cursor: pointer;
  }

  .og-nav-item:hover {
    background-color: rgba(255, 255, 255, 0.05);
    color: white;
  }

  .og-nav-item.active {
    background-color: ${theme.colors.activeBlue};
    color: white;
    box-shadow: ${theme.shadows.blue};
  }

  .og-card {
    background: ${theme.colors.whiteGlass};
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid ${theme.colors.border};
    padding: 1.5rem;
    border-radius: ${theme.borderRadius.xl};
    box-shadow: ${theme.shadows.sm};
    transition: ${theme.transition};
  }

  .og-card:hover {
    border-color: ${theme.colors.primary};
    transform: translateY(-4px);
    box-shadow: ${theme.shadows.xl};
  }

  .og-card-title {
    font-size: 0.75rem;
    font-weight: 700;
    color: ${theme.colors.textMuted};
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1rem;
    display: block;
  }

  .og-header {
    position: sticky;
    top: 0;
    background-color: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid ${theme.colors.border};
    padding: 0.75rem 2rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 40;
  }

  .og-terminal {
    background-color: #020617;
    border: 1px solid #1e293b;
    border-radius: ${theme.borderRadius.lg};
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: ${theme.shadows.lg};
  }

  .og-terminal-header {
    padding: 0.75rem 1.25rem;
    border-bottom: 1px solid #1e293b;
    background-color: ${theme.colors.darkGlass};
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .og-terminal-body {
    flex: 1;
    overflow-y: auto;
    padding: 1.25rem;
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
    line-height: 1.6;
    color: #e2e8f0;
  }

  .og-btn {
    padding: 0.625rem 1.25rem;
    border-radius: ${theme.borderRadius.md};
    font-weight: 600;
    font-size: 0.875rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    transition: all 0.2s ease;
    cursor: pointer;
    border: 1px solid transparent;
  }

  .og-btn:active { transform: scale(0.97); }

  .og-btn-primary {
    background-color: ${theme.colors.primary};
    color: white;
  }
  .og-btn-primary:hover { background-color: ${theme.colors.primaryHover}; }

  .og-btn-secondary {
    background-color: white;
    color: #334155;
    border-color: ${theme.colors.border};
  }
  .og-btn-secondary:hover { 
    background-color: ${theme.colors.bgMain};
    border-color: #cbd5e1;
  }

  .og-btn-danger {
    background-color: ${theme.colors.danger};
    color: white;
  }
  .og-btn-danger:hover { background-color: #dc2626; }

  .og-input {
    background-color: white;
    border: 1px solid ${theme.colors.border};
    border-radius: ${theme.borderRadius.md};
    padding: 0.625rem 1rem;
    font-size: 0.875rem;
    width: 100%;
    outline: none;
    transition: all 0.2s;
  }

  .og-input:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  .og-badge {
    padding: 0.25rem 0.625rem;
    border-radius: ${theme.borderRadius.full};
    font-size: 0.625rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
  }

  .og-badge-online { background-color: #ecfdf5; color: ${theme.colors.success}; border: 1px solid #bbf7d0; }
  .og-badge-offline { background-color: #f1f5f9; color: ${theme.colors.textMuted}; border: 1px solid #e2e8f0; }
  .og-badge-warning { background-color: #fffbeb; color: #b45309; border: 1px solid #fde68a; }

  /* Table Styles */
  .og-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
  }

  .og-table th {
    text-align: left;
    padding: 1rem 1.5rem;
    font-size: 0.625rem;
    font-weight: 700;
    color: ${theme.colors.textMuted};
    text-transform: uppercase;
    letter-spacing: 0.1em;
    border-bottom: 1px solid ${theme.colors.border};
    background-color: rgba(248, 250, 252, 0.5);
  }

  .og-table td {
    padding: 1rem 1.5rem;
    font-size: 0.875rem;
    border-bottom: 1px solid ${theme.colors.border};
    vertical-align: middle;
  }

  .og-table tr:last-child td {
    border-bottom: none;
  }

  .og-table tr:hover td {
    background-color: rgba(59, 130, 246, 0.02);
  }

  @keyframes loading-slide {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }

  .animate-loading-bar {
    animation: loading-slide 1.5s ease-in-out infinite;
  }

  ::-webkit-scrollbar { width: 8px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
    border: 2px solid ${theme.colors.bgMain};
  }
  ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
`;

export const GlobalStyles: React.FC = () => (
  <style dangerouslySetInnerHTML={{ __html: css }} />
);
