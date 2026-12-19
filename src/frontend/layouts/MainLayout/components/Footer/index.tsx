interface FooterProps {
  isHidden: boolean;
}

export function Footer({ isHidden }: FooterProps) {
  const hiddenClass = isHidden ? 'hidden ' : '';
  const className = `${hiddenClass}bg-surface border-t border-border py-5 mt-8`;
  return (
    <footer className={className}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted">
        <p>
          Dữ liệu trích xuất từ <strong>School of Electrical Engineering Student Handbook 2024</strong> (IU-VNU HCMC).
        </p>
        <p>Tiến độ được lưu tự động trên trình duyệt (localStorage).</p>
      </div>
    </footer>
  );
}
