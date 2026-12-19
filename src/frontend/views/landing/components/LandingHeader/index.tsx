import { LandingButton } from '~/frontend/components/LandingButton';

interface LandingHeaderProps {
  onOpenLogin: () => void;
}

export function LandingHeader({ onOpenLogin }: LandingHeaderProps) {
  return (
    <div className="relative max-w-300 mx-auto px-8 pt-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2.5 font-sans font-bold text-logo">
        <span className="size-8 rounded-button bg-accent text-on-accent grid place-items-center text-sm">IU</span>
        SEE-IU Planner
      </div>
      <LandingButton variant="outline" size="sm" onClick={onOpenLogin}>
        Đăng nhập
      </LandingButton>
    </div>
  );
}
