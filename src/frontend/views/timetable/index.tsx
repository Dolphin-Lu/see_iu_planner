'use client';

import { PageSkeleton } from '~/frontend/components/PageSkeleton';
import { PageHeader } from '~/frontend/components/PageHeader';
import { ReviewPanel } from '~/frontend/components/ReviewPanel';
import { QuotaNotice } from '~/frontend/components/QuotaNotice';
import { SavedList } from '~/frontend/components/SavedList';
import { UploadPanel } from '~/frontend/components/UploadPanel';
import { WrongKindNotice } from '~/frontend/components/WrongKindNotice';
import { ROUTE_DIAGRAM, SAVED_REPLACE_NOTE_FILE, SAVED_REPLACE_NOTE_PASTE } from '~/frontend/constants';
import { PasteTextPanel } from './components/PasteTextPanel';
import { StartTabs } from './components/StartTabs';
import { TimetableBoard } from './components/TimetableBoard';
import { UPLOAD_HINT, UPLOAD_UNKNOWN_TEXT, WRONG_KIND_LINK_LABEL, WRONG_KIND_TEXT } from './constants';
import { useTimetablePage } from './hooks';

export function TimetableView() {
  const page = useTimetablePage();

  if (!page.isReady) return <PageSkeleton />;

  const viewData = page.viewData;
  const reviewData = page.review.data;
  const isStart = page.screen === 'start';
  const isReview = page.screen === 'review';
  const isView = page.screen === 'view';
  const isFileTab = page.startTab === 'file';
  const isPasteTab = page.startTab === 'paste';
  const replaceNote = isPasteTab ? SAVED_REPLACE_NOTE_PASTE : SAVED_REPLACE_NOTE_FILE;
  const isAnyReading = page.upload.isReading || page.paste.isReading;

  return (
    <>
      <PageHeader title="Vẽ thời khóa biểu" />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 min-w-0">
        {isStart && (
          <>
            <StartTabs active={page.startTab} isDisabled={isAnyReading} onChange={page.setStartTab} />
            <QuotaNotice {...page.quota} />
            {page.isWrongKind && <WrongKindNotice message={WRONG_KIND_TEXT} linkHref={ROUTE_DIAGRAM} linkLabel={WRONG_KIND_LINK_LABEL} />}
            {isPasteTab && (
              <PasteTextPanel
                text={page.paste.text}
                onTextChange={page.paste.setText}
                isReading={page.paste.isReading}
                isDisabled={page.quota.isExhausted}
                elapsedSeconds={page.paste.elapsedSeconds}
                errorText={page.paste.errorText}
                isUnknown={page.isUnknown}
                onSubmit={page.paste.submitText}
                onCancel={page.paste.cancel}
              />
            )}
            {isFileTab && (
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
            )}
            <SavedList saved={page.saved} replaceNote={replaceNote} onOpen={page.openSaved} />
          </>
        )}
        {isReview && reviewData && <ReviewPanel data={reviewData} review={page.review} onConfirm={page.confirmReview} onReupload={page.backToStart} />}
        {isView && viewData && (
          <div className="space-y-4">
            <button type="button" onClick={page.backToStart} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
              Dán / tải thông tin khác hoặc xem bản đã lưu
            </button>
            {viewData.timetable && <TimetableBoard timetable={viewData.timetable} />}
          </div>
        )}
      </main>
    </>
  );
}
