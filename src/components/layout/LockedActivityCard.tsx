import { AudioLines, Compass } from "lucide-react";

export interface LockedActivityCardProps {
  activityLabel: string;
  turma: string;
  onBackToMap: () => void;
  onOpenPhonics: () => void;
}

export function LockedActivityCard({
  activityLabel,
  turma,
  onBackToMap,
  onOpenPhonics,
}: LockedActivityCardProps) {
  return (
    <section className="mx-auto max-w-xl rounded-[2rem] border-2 border-dashed border-amber-300 bg-white p-7 text-center shadow-sm">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-4xl shadow-inner">
        🧰🔒
      </div>
      <h2 className="mt-4 font-display text-2xl font-bold uppercase text-amber-950">
        A PROFESSORA AINDA VAI ABRIR ESTA FASE!
      </h2>
      <p className="mt-2 text-sm font-bold text-slate-600">
        {activityLabel} ainda está fechadinha para a turma <strong>{turma}</strong>.
        Assim que a professora liberar no painel, ela abre automaticamente aqui!
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onBackToMap}
          className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-amber-600"
        >
          <Compass className="h-5 w-5" />
          Voltar para o Mapa
        </button>
        <button
          type="button"
          onClick={onOpenPhonics}
          className="btn-playful inline-flex items-center gap-2 rounded-2xl border-2 border-teal-300 bg-teal-50 px-5 py-3 text-sm font-extrabold text-teal-900 hover:bg-teal-100"
        >
          <AudioLines className="h-5 w-5" />
          Quadro dos Sons
        </button>
      </div>
    </section>
  );
}
