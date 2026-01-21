export default function Modal({ open, onClose, children }) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/20 z-50 flex items-center justify-center backdrop-blur-sm">
            <div className="glass-panel p-6 rounded-3xl w-96 relative border border-slate-200 animate-in fade-in zoom-in-95 duration-200 shadow-2xl">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
                >
                    <X size={20} />
                </button>
                {title && <h2 className="text-xl font-bold mb-4 text-slate-800 pr-8">{title}</h2>}
                <div className="text-slate-600">
                    {children}
                </div>
            </div>
        </div>);
}
