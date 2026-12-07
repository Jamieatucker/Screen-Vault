interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      className="vault-toast pointer-events-none fixed bottom-4 left-1/2 z-50 w-[min(92vw,28rem)] rounded-lg bg-lions-blue px-4 py-3 text-sm font-medium text-lions-white shadow-card"
    >
      {message}
    </div>
  );
}
