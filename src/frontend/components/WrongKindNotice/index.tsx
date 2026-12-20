import Link from 'next/link';

interface WrongKindNoticeProps {
  message: string;
  linkHref: string;
  linkLabel: string;
}

export function WrongKindNotice({ message, linkHref, linkLabel }: WrongKindNoticeProps) {
  return (
    <p role="alert" className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2">
      {message}{' '}
      <Link href={linkHref} className="font-semibold underline">
        {linkLabel}
      </Link>
    </p>
  );
}
