import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { photos } from '../data'
import { useLang } from '../i18n'
import LangPill from './LangPill'
import { IconButton, Logo } from '../ui'

/** Photo background + frosted-glass bottom card shared by sign-in screens. */
export default function AuthShell({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  const { t } = useLang()
  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      <img src={photos.ob1} alt="" className="absolute inset-0 size-full scale-105 object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,16,12,0.5)_0%,rgba(8,16,12,0)_30%,rgba(8,16,12,0.35)_100%)]" />
      <div className="absolute inset-x-4 top-[calc(var(--top-inset)_+_5px)] flex items-center justify-between">
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant="glass" onClick={onBack} />
        <Logo size={24} />
        <LangPill />
      </div>
      <div className="glass-light absolute inset-x-0 bottom-0 animate-[fadeUp_.6s_cubic-bezier(.2,.8,.2,1)_both] rounded-t-[28px] px-6 pt-8 pb-[calc(var(--bottom-inset)_+_8px)] shadow-float">
        {children}
      </div>
    </div>
  )
}
