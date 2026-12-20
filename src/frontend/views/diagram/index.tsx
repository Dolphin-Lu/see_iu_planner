'use client';

import { PageSkeleton } from '~/frontend/components/PageSkeleton';
import { PageHeader } from '~/frontend/components/PageHeader';
import { ReviewPanel } from '~/frontend/components/ReviewPanel';
import { QuotaNotice } from '~/frontend/components/QuotaNotice';
import { SavedList } from '~/frontend/components/SavedList';
import { UploadPanel } from '~/frontend/components/UploadPanel';
import { WrongKindNotice } from '~/frontend/components/WrongKindNotice';
import { ROUTE_TIMETABLE, SAVED_REPLACE_NOTE_FILE } from '~/frontend/constants';
import { CurriculumDiagram } from './components/CurriculumDiagram';
import { UPLOAD_HINT, UPLOAD_UNKNOWN_TEXT, WRONG_KIND_LINK_LABEL, WRONG_KIND_TEXT } from './constants';
import { useDiagramPage } from './hooks';

export function DiagramView() {
  const page = useDiagramPage();

  if (!page.isReady) return <PageSkeleton />;

  const viewData = page.viewData;
  const reviewData = page.review.data;
  const isStart = page.screen === 'start';
  const isReview = page.screen === 'review';
  const isView = page.screen === 'view';

  return (
    <>
      <PageHeader title="Vẽ sơ đồ" />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 min-w-0">
        {isStart && (
          <>
            {page.isWrongKind && <WrongKindNotice message={WRONG_KIND_TEXT} linkHref={ROUTE_TIMETABLE} linkLabel={WRONG_KIND_LINK_LABEL} />}
            <QuotaNotice {...page.quota} />
            <UploadPanel
              isReading={page.upload.isReading}
              isDisabled={page.quota.isExhausted}
              elapsedSeconds={page.upload.elapsedSeconds}
              errorText={page.upload.errorText}
              isUnknown={page.isUnknown}
              hintText={UPLOAD_HINT}
              unknownText={UPLOAD_UNKNOWN_TEXT}
              onPickFile={page.upload.pickFile}
              onCancel={page.upload.cancel}
            />
            <SavedList saved={page.saved} replaceNote={SAVED_REPLACE_NOTE_FILE} onOpen={page.openSaved} />
          </>
        )}
        {isReview && reviewData && <ReviewPanel data={reviewData} review={page.review} onConfirm={page.confirmReview} onReupload={page.backToStart} />}
        {isView && viewData && (
          <div className="space-y-4">
            <button type="button" onClick={page.backToStart} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
              Tải file khác / xem bản đã lưu
            </button>
            {viewData.curriculum && <CurriculumDiagram curriculum={viewData.curriculum} statuses={page.statuses} />}
          </div>
        )}
      </main>
    </>
  );
}
