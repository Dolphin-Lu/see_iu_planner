'use client';

import { useState } from 'react';
import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react';
import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import { SEARCH_CLEAR_LABEL, SEARCH_EMPTY_TEXT, SEARCH_LABEL, SEARCH_PLACEHOLDER } from '~/frontend/views/diagram/constants';
import { CourseBadge } from '~/frontend/views/diagram/components/CourseBadge';
import { Icon } from '~/frontend/components/Icon';
import { searchCourses } from '~/frontend/views/diagram/helpers';

interface CourseSearchProps {
  curriculum: CurriculumData;
  focusCode: string | null;
  onChoose: (code: string | null) => void;
}

export function CourseSearch({ curriculum, focusCode, onChoose }: CourseSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setOpen] = useState(false);
  const results = searchCourses(curriculum, query);
  const isListShown = isOpen && query.trim() !== '';

  const choose = (course: CurriculumCourse) => {
    setQuery('');
    setOpen(false);
    onChoose(course.code);
  };

  const clear = () => {
    setQuery('');
    setOpen(false);
    onChoose(null);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const first = results[0];
    if (isListShown && first) {
      choose(first);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form role="search" onSubmit={handleSubmit} className="relative flex-1 min-w-0 basis-64">
        <Icon name="search" className="absolute left-4 top-3.5 w-5 h-5 text-text-muted pointer-events-none" />
        <input
          type="text"
          value={query}
          aria-label={SEARCH_LABEL}
          placeholder={SEARCH_PLACEHOLDER}
          autoComplete="off"
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="w-full h-12 pl-12 pr-4 rounded-full border border-border-strong bg-surface text-sm text-text"
        />
        {isListShown && (
          <ul className="absolute z-20 inset-x-0 top-full mt-1 max-h-80 overflow-y-auto rounded-cell border border-border bg-surface shadow-card">
            {results.map((course) => (
              <li key={course.code}>
                <button type="button" onClick={() => choose(course)} className="w-full flex items-center gap-3 px-3 py-2 text-left text-sm text-text hover:bg-surface-muted focus-visible:bg-surface-muted">
                  <CourseBadge code={course.code} name={course.name} category={course.category} />
                  <span className="min-w-0">
                    <span className="block font-semibold">{course.name}</span>
                    <span className="block text-xs text-text-muted">{course.code}</span>
                  </span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-3 py-2 text-sm text-text-muted">{SEARCH_EMPTY_TEXT}</li>}
          </ul>
        )}
      </form>
      {focusCode !== null && (
        <button type="button" onClick={clear} className="h-12 px-5 rounded-full border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
          {SEARCH_CLEAR_LABEL}
        </button>
      )}
    </div>
  );
}
