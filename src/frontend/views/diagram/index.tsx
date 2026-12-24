'use client';

import { PageSkeleton } from '~/frontend/components/PageSkeleton';
import { PageHeader } from '~/frontend/components/PageHeader';
import { ReviewPanel } from '~/frontend/components/ReviewPanel';
import { QuotaNotice } from '~/frontend/components/QuotaNotice';
import { SavedList } from '~/frontend/components/SavedList';
import { UploadPanel } from '~/frontend/components/UploadPanel';
import { WrongKindNotice } from '~/frontend/components/WrongKindNotice';
import { ROUTE_TIMETABLE, SAVED_REPLACE_NOTE_FILE } from '~/frontend/constants';
import { KnownHandbookPanel } from './components/KnownHandbookPanel';
import { PagePickerPanel } from './components/PagePickerPanel';
import { ProgramChoicePanel } from './components/ProgramChoicePanel';
import { CurriculumDiagram } from './components/CurriculumDiagram';
import { LibraryPanel } from './components/LibraryPanel';
import { LibraryView } from './components/LibraryView';
import { CUSTOM_UPLOAD_TITLE, UPLOAD_HINT, UPLOAD_UNKNOWN_TEXT, WRONG_KIND_LINK_LABEL, WRONG_KIND_TEXT } from './constants';
import { useDiagramPage } from './hooks';

export function DiagramView() {
  const page = useDiagramPage();

  if (!page.isReady) return <PageSkeleton />;

  const viewData = page.viewData;
  const reviewData = page.review.data;
  const libraryProgram = page.library.program;
  const isStartScreen = page.screen === 'start';
  const isStart = isStartScreen && libraryProgram === null;
  const isLibrary = isStartScreen && libraryProgram !== null;
  const isReview = page.screen === 'review';
  const isView = page.screen === 'view';
  const isPicking = page.picker.phase !== 'idle';
  const knownFaculty = page.picker.knownFaculty;
  const pickerError = page.picker.errorText;
  const isChoosing = page.programChoice !== null;
  const choicePrograms = page.programChoice?.programs ?? [];
  const isScanning = page.picker.phase === 'opening' || page.picker.phase === 'scanning' || page.picker.phase === 'building';
  const isBusy = page.upload.isReading || isScanning;

  // Đang chọn trang hoặc chọn ngành từ file thì cần cả bề ngang, còn lại chia hai cột.
  const needsFullWidth = isPicking || isChoosing;
  const libraryClass = needsFullWidth ? 'lg:col-span-3' : 'lg:col-span-2';
  const uploadClass = needsFullWidth ? 'lg:col-span-3 space-y-4 min-w-0' : 'space-y-4 min-w-0';

  return (
    <>
      <PageHeader title="Vẽ sơ đồ" />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 min-w-0">
        {isStart && (
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-3 items-start">
            <div className={libraryClass}>
              <LibraryPanel library={page.library} isDisabled={isBusy} />
            </div>
            <div className={uploadClass}>
            <h2 className="text-base font-bold text-text">{CUSTOM_UPLOAD_TITLE}</h2>
            {page.isWrongKind && <WrongKindNotice message={WRONG_KIND_TEXT} linkHref={ROUTE_TIMETABLE} linkLabel={WRONG_KIND_LINK_LABEL} />}
            <QuotaNotice {...page.quota} />
            {knownFaculty && <KnownHandbookPanel faculty={knownFaculty} onChoose={page.openKnownProgram} onReadOwnFile={page.picker.readOwnFile} onCancel={page.picker.cancel} />}
            {isPicking && !knownFaculty && <PagePickerPanel picker={page.picker} />}
            {!isPicking && pickerError && (
              <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
                {pickerError}
              </p>
            )}
            {isChoosing && (
              <ProgramChoicePanel
                programs={choicePrograms}
                isReading={page.upload.isReading}
                elapsedSeconds={page.upload.elapsedSeconds}
                errorText={page.upload.errorText}
                onChoose={page.chooseProgram}
                onCancel={page.backToStart}
              />
            )}
            {!isPicking && !isChoosing && <UploadPanel
              isReading={page.upload.isReading}
              isDisabled={page.quota.isExhausted}
              elapsedSeconds={page.upload.elapsedSeconds}
              errorText={page.upload.errorText}
              isUnknown={page.isUnknown}
              hintText={UPLOAD_HINT}
              unknownText={UPLOAD_UNKNOWN_TEXT}
              onPickFile={page.pickFile}
              onCancel={page.upload.cancel}
            />}
            <SavedList saved={page.saved} replaceNote={SAVED_REPLACE_NOTE_FILE} onOpen={page.openSaved} />
            </div>
          </div>
        )}
        {isLibrary && libraryProgram && <LibraryView program={libraryProgram} source={page.library.faculty.source} statuses={page.statuses} onBack={page.library.close} />}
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
