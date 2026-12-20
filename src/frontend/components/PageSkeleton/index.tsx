// Khung xương giữ chỗ khi đang chờ phiên đăng nhập: cùng bề rộng và chiều cao tối thiểu để bố cục không nhảy.
export function PageSkeleton() {
  return (
    <div className="flex-1 flex flex-col bg-bg" aria-busy="true" aria-label="Đang tải trang">
      <div className="h-14 bg-primary" />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 min-w-0">
        <div className="h-24 rounded-card bg-surface-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-64 rounded-card bg-surface-muted animate-pulse motion-reduce:animate-none" />
      </div>
    </div>
  );
}
