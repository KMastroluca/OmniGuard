
export const theme = {
  colors: {
    void: '#0f172a',
    voidLight: '#1e293b',
    primary: '#3b82f6',
    primaryHover: '#1d4ed8',
    activeBlue: '#2563eb',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    bgMain: '#f8fafc',
    border: '#e2e8f0',
    textMain: '#0f172a',
    textMuted: '#64748b',
    whiteGlass: 'rgba(255, 255, 255, 0.8)',
    darkGlass: 'rgba(15, 23, 42, 0.5)',
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    blue: '0 4px 12px rgba(37, 99, 235, 0.3)',
  },
  borderRadius: {
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1.25rem',
    xl: '1.5rem',
    full: '9999px',
  },
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
};

export type Theme = typeof theme;
