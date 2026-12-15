import React from 'react';

// Keep teaching notes outside the highlight root so text offsets remain stable.
export default function PersianExplanation({text}) {
  if (!text) return null;
  return <span lang="fa" dir="rtl" role="note" aria-label="توضیح تکمیلی"
    className="mhba-persian-explanation">({text})</span>;
}
