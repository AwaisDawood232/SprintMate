import { format, parseISO } from 'date-fns';

// Turns a stored date into a local date at midnight (avoids off-by-one-day bugs).
export const toLocalDate = (value) => parseISO(String(value).slice(0, 10));

// Formats a sprint's dates like "Dec 1 – Dec 14" (empty when dates are not set).
export const formatRange = (sprint) =>
  sprint.startDate && sprint.endDate ? `${format(toLocalDate(sprint.startDate), 'MMM d')} – ${format(toLocalDate(sprint.endDate), 'MMM d')}` : '';

