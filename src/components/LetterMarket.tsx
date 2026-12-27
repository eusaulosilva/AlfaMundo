import { useState } from 'react';
import { Check, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { MARKET_ITEMS } from '../data/curriculum';
import { formatFriendlyError } from '../lib/literacyFormat';
import { playGentleSound } from '../lib/speech';
import type { MarketItem, StudentProfile } from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';

interface LetterMarketProps {
  student: StudentProfile;
  onBuyOrEquip: (item: MarketItem) => Promise<void>;
}

export function LetterMarket({ student, onBuyOrEquip }: LetterMarketProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);

  const handleAction = async (item: MarketItem) => {
    const owned = student.ownedItems.includes(item.id);
    if (!owned && student.stars < item.price) {
      setNotice(
        `Você precisa de mais ${item.price - student.stars} estrelas para conquistar "${item.name}". Jogue uma missão ou leia no Caderno!`
      );
      return;
    }
    setNotice(null);
    setBusyId(item.id);
    try {
      await onBuyOrEquip(item);
      playGentleSound(owned ? 'success' : 'celebrate');
      if (!owned) {
        setCelebrating(true);
        window.setTimeout(() => setCelebrating(false), 1900);
      }
      setNotice(
        owned
          ? `${item.name} equipado no seu perfil!`
          : `🎉 Parabéns! Você conquistou ${item.name} no Mercadinho das Letras!`
      );
    } catch (err) {
      setNotice(formatFriendlyError(err, 'Não foi possível concluir a troca agora. Tente novamente.'));
    } finally {
      setBusyId(null);
    }
  };

  const categories: { id: MarketItem['category']; title: string; subtitle: string }[] = [
    {
      id: 'avatar',
      title: 'Companheiros Exploradores',
      subtitle: 'Escolha quem vai viajar com você pelos 6 territórios.',
    },
    {
      id: 'adesivo',
      title: 'Adesivos do Caderno',
      subtitle: 'Colecione selos especiais com suas estrelas.',
    },
    {
      id: 'tema',
      title: 'Conquistas Especiais',
      subtitle: 'Itens raros para grandes leitores.',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <ConfettiBurst active={celebrating} calmMode={student.inclusiveSettings.highContrast} />

      <section className="rounded-[2rem] border-2 border-violet-300 bg-gradient-to-br from-violet-100 via-white to-amber-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-900">
              <ShoppingBag className="h-3.5 w-3.5" />
              Recompensas Lúdicas
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              🛍️ Mercadinho das Letras
            </h2>
            <p className="text-sm font-bold text-slate-600">
              Troque suas estrelas por avatares e adesivos divertidos!
            </p>
          </div>
          <div className="inline-flex items-center gap-2.5 self-start rounded-2xl border-2 border-amber-300 bg-amber-100 px-5 py-3 shadow-xs sm:self-auto">
            <Star className="h-7 w-7 fill-amber-500 text-amber-600" />
            <div>
              <p className="text-[11px] font-extrabold uppercase text-amber-800">Seu saldo</p>
              <p className="font-display text-2xl font-bold text-amber-950">
                {student.stars} estrelas
              </p>
            </div>
          </div>
        </div>

        {notice && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-900 break-words">
            <Sparkles className="h-4 w-4 shrink-0 text-violet-600" />
            <span className="min-w-0">{notice}</span>
          </div>
        )}
      </section>

      {categories.map((cat) => (
        <section key={cat.id} className="space-y-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">{cat.title}</h3>
            <p className="text-xs font-bold text-slate-500">{cat.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {MARKET_ITEMS.filter((i) => i.category === cat.id).map((item) => {
              const owned = student.ownedItems.includes(item.id);
              const equipped = student.avatarId === item.id;
              const canAfford = student.stars >= item.price;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-3xl border-2 p-5 shadow-xs transition ${
                    equipped
                      ? 'border-violet-500 bg-violet-50/70'
                      : owned
                        ? 'border-emerald-300 bg-white'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-4xl shadow-inner">
                      {item.emoji}
                    </div>
                    <div>
                      <h4 className="font-display text-lg font-bold text-slate-900">
                        {item.name}
                      </h4>
                      <p className="mt-0.5 text-xs font-semibold text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-700">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                      {item.price === 0 ? 'Inicial' : `${item.price} ⭐`}
                    </span>

                    {item.category === 'avatar' && equipped ? (
                      <span className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white">
                        <Check className="h-4 w-4" />
                        Equipado
                      </span>
                    ) : owned ? (
                      item.category === 'avatar' ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleAction(item)}
                          className="btn-playful min-h-[42px] rounded-2xl bg-violet-100 px-4 py-2 text-xs font-extrabold text-violet-900 hover:bg-violet-200"
                        >
                          Usar Avatar
                        </button>
                      ) : (
                        <span className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-emerald-100 px-4 py-2 text-xs font-extrabold text-emerald-800">
                          <Check className="h-4 w-4" />
                          Na Coleção
                        </span>
                      )
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === item.id || !canAfford}
                        onClick={() => void handleAction(item)}
                        className={`btn-playful min-h-[42px] rounded-2xl px-4 py-2 text-xs font-extrabold ${
                          canAfford
                            ? 'bg-amber-500 text-white hover:bg-amber-600'
                            : 'cursor-not-allowed bg-slate-100 text-slate-400 shadow-none'
                        }`}
                      >
                        {busyId === item.id ? 'Trocando...' : 'Trocar ⭐'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
