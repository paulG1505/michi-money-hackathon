export function CromoCard() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="font-display text-2xl">¡Tu cromo!</h2>
      <img src="/assets/cromos/cromo-1.png" alt="Cromo" className="w-56" />
      <p className="text-sm text-michi-dark/70">El plan 4 implementa el cierre completo.</p>
    </div>
  );
}
