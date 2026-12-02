/** Tailwind classes for text inputs, selects and textareas; turns red when the field has an error. */
export function inputClasses(hasError = false) {
  const base =
    'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2'
  return hasError
    ? `${base} border-red-400 focus:border-red-500 focus:ring-red-200`
    : `${base} border-slate-300 focus:border-blue-500 focus:ring-blue-200`
}
