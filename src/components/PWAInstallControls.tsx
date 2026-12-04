import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { Language } from '../types/game';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ language: Language }> = ({ language }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{language === 'ar' ? 'تثبيت أوفلاين' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-sky-400" />
          <span>{language === 'ar' ? 'تثبيت iOS' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="w-full max-w-sm rounded-xl bg-slate-900 border border-slate-700 p-6 shadow-xl">
              <h3 className="text-base font-bold text-white">
                {language === 'ar' ? 'التثبيت على iPhone / iPad' : 'Install on iPhone / iPad'}
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                {language === 'ar' ? (
                  <>
                    1. اضغط زر <strong>المشاركة (Share)</strong> في شريط Safari.<br />
                    2. مرر للأسفل واختر <strong>إضافة إلى الصفحة الرئيسية (Add to Home Screen)</strong>.
                  </>
                ) : (
                  <>
                    1. Tap the <strong>Share</strong> button in Safari toolbar.<br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg bg-slate-800 hover:bg-slate-700 py-2 text-xs font-bold text-slate-100"
              >
                {language === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ language: Language }> = ({ language }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-3 start-3 z-50 flex items-center gap-2 rounded-lg bg-amber-600/95 px-3 py-1.5 text-xs font-bold text-white shadow-lg border border-amber-400/50 backdrop-blur-sm pointer-events-none"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {language === 'ar'
          ? 'وضع بدون إنترنت — تعمل اللعبة من الذاكرة المحلية'
          : 'Offline Mode — Playing from local cache'}
      </span>
    </div>
  );
};
