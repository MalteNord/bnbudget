/* components/LoadingOverlay.tsx */
export default function LoadingOverlay() {
  return (
    <div className="absolute inset-0 z-[999] flex items-center justify-center
                    bg-white/70 dark:bg-black/60 backdrop-blur-sm">
      <div className="h-14 w-14 rounded-full border-[6px] border-blue-600/80
                      border-t-transparent animate-spin" />
    </div>
  );
}
