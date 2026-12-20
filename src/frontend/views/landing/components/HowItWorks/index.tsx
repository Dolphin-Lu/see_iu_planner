import { Reveal } from '~/frontend/components/Reveal';

interface Step {
  number: string;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  { number: '1', title: 'Nhập MSSV', description: 'Planner tự nhận ngành CEA hay ET từ mã số sinh viên.' },
  { number: '2', title: 'Đánh dấu môn đã học', description: 'Chọn Đậu hoặc Rớt cho từng môn, hoặc tick nhanh cả Năm 1.' },
  { number: '3', title: 'Xem môn đủ điều kiện', description: 'Bộ lọc “Đủ ĐK học” cho biết kỳ này đăng ký được gì.' },
];

function renderStep(step: Step, index: number) {
  const delayClassName = `reveal-delay-${index % 4}`;
  return (
    <Reveal key={step.number} className={`h-full ${delayClassName}`}>
      <div className="h-full flex flex-col gap-2.5 border-t-2 border-primary pt-5">
        <span className="font-serif text-step text-accent-text">{step.number}</span>
        <h3 className="m-0 text-lg font-semibold">{step.title}</h3>
        <p className="m-0 text-body-sm leading-relaxed text-text-muted">{step.description}</p>
      </div>
    </Reveal>
  );
}

export function HowItWorks() {
  return (
    <section className="max-w-300 mx-auto px-8 pt-12 pb-22 grid gap-8 grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
      {STEPS.map(renderStep)}
    </section>
  );
}
