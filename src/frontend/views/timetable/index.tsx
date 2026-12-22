'use client';

import { PageSkeleton } from '~/frontend/components/PageSkeleton';
import { PageHeader } from '~/frontend/components/PageHeader';
import { ReviewPanel } from '~/frontend/components/ReviewPanel';
import { QuotaNotice } from '~/frontend/components/QuotaNotice';
import { SavedList } from '~/frontend/components/SavedList';
import { UploadPanel } from '~/frontend/components/UploadPanel';
import { WrongKindNotice } from '~/frontend/components/WrongKindNotice';
import { ROUTE_DIAGRAM } from '~/frontend/constants';
import { ConflictPicker } from './components/ConflictPicker';
import { ImageRedactPanel } from './components/ImageRedactPanel';
import { PasteTextPanel } from './components/PasteTextPanel';
import { SessionActions } from './components/SessionActions';
import { StartTabs } from './components/StartTabs';
import { TermChoicePanel } from './components/TermChoicePanel';
import { TimetableBoard } from './components/TimetableBoard';
import { UnplacedTray } from './components/UnplacedTray';
import { UnsavedBar } from './components/UnsavedBar';
import {
  TIMETABLE_ADD_NOTE_FILE,
  TIMETABLE_ADD_NOTE_PASTE,
  TIMETABLE_FULL_NOTE,
  UPLOAD_HINT,
  UPLOAD_UNKNOWN_TEXT,
  WRONG_KIND_LINK_LABEL,
  WRONG_KIND_TEXT,
} from './constants';
import { buildSessionCardInfo } from './helpers';
import { useTimetablePage } from './hooks';

export function TimetableView() {
  const page = useTimetablePage();

  if (!page.isReady) return <PageSkeleton />;

  const reviewData = page.review.data;
  const merge = page.merge;
  const isMerging = merge.stage !== 'idle';
  const isStart = page.screen === 'start';
  const isReview = page.screen === 'review';
  const isView = page.screen === 'view';
  const hasImage = page.image.previewUrl !== null;
  const isFileTab = page.startTab === 'file';
  const isPasteTab = page.startTab === 'paste';
  const addNote = isPasteTab ? TIMETABLE_ADD_NOTE_PASTE : TIMETABLE_ADD_NOTE_FILE;
  const isAnyReading = page.upload.isReading || page.paste.isReading;
  const isInputLocked = page.quota.isExhausted || page.isGridFull || page.draft.isBaseLoading;
  const selectedSession = page.selection.selectedIndex === null ? null : page.draftSessions[page.selection.selectedIndex];
  const mergeTerm = merge.stage === 'term_choice';
  const clash = merge.clash;

  return (
    <>
      <PageHeader title="Vẽ thời khóa biểu" />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 min-w-0">
        {mergeTerm && (
          <TermChoicePanel currentTerm={merge.currentTerm} newTerm={merge.newTerm} onMerge={merge.chooseMerge} onStartNew={merge.chooseStartNew} onCancel={merge.cancel} />
        )}
        {clash && (
          <ConflictPicker
            stepText={clash.stepText}
            clashCount={clash.clashCount}
            first={clash.first}
            second={clash.second}
            firstColorIndex={clash.firstColorIndex}
            secondColorIndex={clash.secondColorIndex}
            onKeepFirst={merge.keepFirst}
            onKeepSecond={merge.keepSecond}
            onCancel={merge.cancel}
          />
        )}
        {!isMerging && isStart && (
          <>
            <StartTabs active={page.startTab} isDisabled={isAnyReading} onChange={page.setStartTab} />
            <QuotaNotice {...page.quota} />
            {page.isGridFull && (
              <p role="alert" className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2">
                {TIMETABLE_FULL_NOTE}
              </p>
            )}
            {page.isWrongKind && <WrongKindNotice message={WRONG_KIND_TEXT} linkHref={ROUTE_DIAGRAM} linkLabel={WRONG_KIND_LINK_LABEL} />}
            {isPasteTab && hasImage && page.upload.isReading && (
              <UploadPanel
                isReading={page.upload.isReading}
                isDisabled
                elapsedSeconds={page.upload.elapsedSeconds}
                errorText={null}
                isUnknown={false}
                hintText={UPLOAD_HINT}
                unknownText={UPLOAD_UNKNOWN_TEXT}
                onPickFile={page.upload.pickFile}
                onCancel={page.upload.cancel}
              />
            )}
            {isPasteTab && hasImage && !page.upload.isReading && (
              <ImageRedactPanel image={page.image} isDisabled={isInputLocked} uploadErrorText={page.upload.errorText} isUnknown={page.isUnknown} onSubmit={page.submitImage} onCancel={page.image.clear} />
            )}
            {isPasteTab && !hasImage && (
              <PasteTextPanel
                text={page.paste.text}
                onTextChange={page.paste.setText}
                isReading={page.paste.isReading}
                isDisabled={isInputLocked}
                elapsedSeconds={page.paste.elapsedSeconds}
                errorText={page.paste.errorText}
                isUnknown={page.isUnknown}
                onSubmit={page.paste.submitText}
                onCancel={page.paste.cancel}
                onImageSelected={page.image.setImage}
                imageErrorText={page.image.errorText}
              />
            )}
            {isFileTab && (
              <UploadPanel
                isReading={page.upload.isReading}
                isDisabled={isInputLocked}
                elapsedSeconds={page.upload.elapsedSeconds}
                errorText={page.upload.errorText}
                isUnknown={page.isUnknown}
                hintText={UPLOAD_HINT}
                unknownText={UPLOAD_UNKNOWN_TEXT}
                onPickFile={page.upload.pickFile}
                onCancel={page.upload.cancel}
              />
            )}
            <SavedList saved={page.saved} replaceNote={addNote} onOpen={page.openView} />
            {(page.isDirty || page.draftUnplaced.length > 0) && (
              <button type="button" onClick={page.openView} className="h-10 px-4 rounded-button border border-accent bg-accent-soft text-sm font-semibold text-text transition">
                Mở bản nháp chưa lưu
              </button>
            )}
          </>
        )}
        {!isMerging && isReview && reviewData && (
          <ReviewPanel data={reviewData} review={page.review} onConfirm={page.addToTimetable} onReupload={page.backToStart} confirmLabel="Thêm vào lịch" />
        )}
        {!isMerging && isView && (
          <div className="space-y-4">
            <button type="button" onClick={page.backToStart} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
              Dán / tải thêm thông tin
            </button>
            {page.isDirty && (
              <UnsavedBar
                isSaving={page.draft.isSaving}
                isAskingDiscard={page.draft.isAskingDiscard}
                unplacedCount={page.draftUnplaced.length}
                errorText={page.draft.errorText}
                onSave={page.draft.save}
                onAskDiscard={page.draft.askDiscard}
                onConfirmDiscard={page.draft.confirmDiscard}
                onCancelDiscard={page.draft.cancelDiscard}
              />
            )}
            <TimetableBoard term={page.draftTerm} sessions={page.draftSessions} selectedIndex={page.selection.selectedIndex} onSelect={page.selection.select} />
            {selectedSession && (
              <SessionActions
                info={buildSessionCardInfo(selectedSession)}
                isAsking={page.selection.isAsking}
                onAskRemove={page.selection.askRemove}
                onConfirmRemove={page.selection.confirmRemove}
                onCancel={page.selection.cancel}
              />
            )}
            <UnplacedTray
              items={page.draftUnplaced}
              onEdit={page.updateUnplaced}
              onPlace={merge.beginFromTray}
              onRemove={page.removeUnplaced}
            />
          </div>
        )}
      </main>
    </>
  );
}
