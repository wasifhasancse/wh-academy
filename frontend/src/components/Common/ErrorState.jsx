import { HiExclamationTriangle } from "react-icons/hi2";

export default function ErrorState({
  title = "Something went wrong",
  message = "We could not load this content. Please try again.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="w-full rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-rose-700 shadow-sm">
        <HiExclamationTriangle className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-base font-extrabold text-rose-950">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-rose-800">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-secondary mt-5 text-xs font-bold"
        >
          Try again
        </button>
      )}
    </div>
  );
}
