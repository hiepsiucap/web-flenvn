"use client";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import type { Book } from "@/lib/dashboard-data";

export function BookPicker({
  books,
  value,
  onChange,
  disabled,
}: {
  books: Book[];
  value: string;
  onChange: (bookId: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-1.5">
      <Select value={value} onValueChange={(next) => next && onChange(next)} disabled={disabled}>
        <SelectTrigger className="data-[size=default]:h-11 w-full" aria-label="Save to book">
          <span className="truncate text-left">{books.find((book) => book.id === value)?.title ?? "Choose a book"}</span>
        </SelectTrigger>
        <SelectContent>
          {books.map((book) => (
            <SelectItem key={book.id} value={book.id}>
              {book.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
