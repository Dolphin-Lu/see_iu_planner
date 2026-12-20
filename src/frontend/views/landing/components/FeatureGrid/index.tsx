import { Reveal } from '~/frontend/components/Reveal';

interface Feature {
  number: string;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  { number: '01', title: 'Sơ đồ theo học kỳ', description: 'Toàn bộ chương trình CEA và ET, chia theo năm và học kỳ như handbook.' },
  { number: '02', title: 'Tra tiên quyết', description: 'Bấm một môn để xem môn tiên quyết, song hành và các môn nó mở khóa.' },
  { number: '03', title: 'Đánh dấu đậu / rớt', description: 'Ba trạng thái cho mỗi môn, lưu lên cloud theo MSSV.' },
  { number: '04', title: 'Môn đủ điều kiện', description: 'Lọc ngay những môn bạn đã đủ tiên quyết để đăng ký kỳ tới.' },
];

function renderFeature(feature: Feature, index: number) {
  const delayClassName = `reveal-delay-${index % 4}`;
  return (
    <Reveal key={feature.number} className={`h-full ${delayClassName}`}>
      <div className="card-hover h-full bg-surface border border-border rounded-card p-6 flex flex-col gap-2.5">
        <span className="size-10 rounded-cell bg-accent-soft text-accent-text grid place-items-center font-bold">{feature.number}</span>
        <h3 className="m-0 text-lg font-semibold">{feature.title}</h3>
        <p className="m-0 text-body-sm leading-relaxed text-text-muted">{feature.description}</p>
      </div>
    </Reveal>
  );
}

export function FeatureGrid() {
  return (
    <section className="max-w-300 mx-auto px-8 pt-22 pb-10">
      <h2 className="m-0 mb-10 font-serif text-section leading-tight">Mọi thứ cần để xếp lịch học</h2>
      <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">{FEATURES.map(renderFeature)}</div>
    </section>
  );
}
