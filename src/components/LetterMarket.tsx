import { useState } from 'react';
import { BookOpen, Check, Lock, ShoppingBag, Sparkles, Star, Volume2 } from 'lucide-react';
import { MARKET_ITEMS } from '../data/curriculum';
import {
  formatFriendlyError,
  formatLiteracyText,
  getLetterStyleClass,
  type LetterStyle,
} from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher } from '../lib/speech';
import type { MarketItem, StudentProfile, VoiceClip } from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';

interface LetterMarketProps {
  student: StudentProfile;
  voiceClips?: Record<string, VoiceClip>;
  letterStyle?: LetterStyle;
  onBuyOrEquip: (item: MarketItem) => Promise<void>;
}

export function LetterMarket({
  student,
  voiceClips = {},
  letterStyle = 'bastao',
  onBuyOrEquip,
}: LetterMarketProps) {
  const [activeTab, setActiveTab] = useState<'loja' | 'album'>('loja');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);

  const letterClass = getLetterStyleClass(letterStyle);
  const stickerItems = MARKET_ITEMS.filter((i) => i.category === 'figurinha');
  const ownedStickersCount = stickerItems.filter((i) => student.ownedItems.includes(i.id)).length;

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
        if (item.curiosity) {
          speakAsTeacher(item.curiosity, {
            slow: student.inclusiveSettings.slowSpeech,
            voiceClips,
          });
        }
      }
      setNotice(
        owned
          ? `${item.name} equipado no seu perfil!`
          : item.category === 'figurinha'
            ? `📖 Figurinha "${item.name}" colada no Álbum da Lumi! Toque em Ouvir para descobrir a curiosidade!`
            : `🎉 Parabéns! Você conquistou ${item.name} no Mercadinho das Letras!`
      );
    } catch (err) {
      setNotice(formatFriendlyError(err, 'Não foi possível concluir a troca agora. Tente novamente.'));
    } finally {
      setBusyId(null);
    }
  };

  const categories: { id: 'avatar' | 'adesivo' | 'tema'; title: string; subtitle: string }[] = [
    {
      id: 'avatar',
      title: 'Companheiros Exploradores',
      subtitle: 'Escolha quem vai viajar com você pelas trilhas do AlfaMundo.',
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
              Recompensas Lúdicas & Leitura
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              🛍️ Mercadinho & Álbum da Lumi
            </h2>
            <p className="text-sm font-bold text-slate-600">
              Troque estrelas por avatares ou cole figurinhas que revelam curiosidades para ler e ouvir!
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

        {/* Tab switcher: Loja vs Álbum da Lumi */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              setActiveTab('loja');
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              activeTab === 'loja'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'border-2 border-violet-200 bg-white text-violet-900 hover:bg-violet-50'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Avatares & Selos</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              setActiveTab('album');
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              activeTab === 'album'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'border-2 border-amber-300 bg-white text-amber-950 hover:bg-amber-50'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>
              📖 Álbum da Lumi ({ownedStickersCount}/{stickerItems.length})
            </span>
          </button>
        </div>

        {notice && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-900 break-words">
            <Sparkles className="h-4 w-4 shrink-0 text-violet-600" />
            <span className="min-w-0">{notice}</span>
          </div>
        )}
      </section>

      {activeTab === 'album' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                📖 Álbum de Figurinhas Leitoras da Lumi
              </h3>
              <p className="text-xs font-bold text-slate-600">
                Cada figurinha colada abre uma curiosidade em caixa alta com áudio humano para praticar leitura!
              </p>
            </div>
            <div className="h-3 w-44 overflow-hidden rounded-full bg-amber-100 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all"
                style={{
                  width: `${Math.max(8, Math.round((ownedStickersCount / Math.max(1, stickerItems.length)) * 100))}%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {stickerItems.map((item) => {
              const owned = student.ownedItems.includes(item.id);
              const canAfford = student.stars >= item.price;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-3xl border-2 p-5 shadow-xs transition ${
                    owned
                      ? 'border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/50'
                      : 'border-dashed border-slate-300 bg-slate-50/70'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl shadow-inner ${
                            owned ? 'bg-amber-100' : 'bg-slate-200 grayscale opacity-70'
                          }`}
                        >
                          {item.emoji}
                        </div>
                        <div>
                          <span className="inline-block rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-violet-800">
                            {item.theme || 'Coleção Lumi'}
                          </span>
                          <h4 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                            {item.name}
                          </h4>
                        </div>
                      </div>
                      {owned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
                          <Check className="h-3.5 w-3.5" /> Colada!
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-900">
                          <Lock className="h-3 w-3" /> {item.price} ⭐
                        </span>
                      )}
                    </div>

                    {owned && item.curiosity ? (
                      <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-white p-3.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-700">
                          💡 Curiosidade para ler:
                        </p>
                        <p className={`mt-1 text-base font-bold leading-relaxed text-slate-900 ${letterClass}`}>
                          {formatLiteracyText(item.curiosity, letterStyle)}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs font-semibold text-slate-500">
                        {item.description} Troque {item.price} estrelas para colar no álbum e revelar a curiosidade secreta!
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    {owned && item.curiosity ? (
                      <button
                        type="button"
                        onClick={() =>
                          speakAsTeacher(item.curiosity!, {
                            slow: student.inclusiveSettings.slowSpeech,
                            voiceClips,
                          })
                        }
                        className="btn-playful inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-amber-600"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Ouvir Curiosidade</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === item.id || !canAfford}
                        onClick={() => void handleAction(item)}
                        className={`btn-playful min-h-[42px] rounded-2xl px-4 py-2 text-xs font-extrabold ${
                          canAfford
                            ? 'bg-amber-500 text-white hover:bg-amber-600'
                            : 'bg-slate-200 text-slate-500 shadow-none'
                        }`}
                      >
                        {busyId === item.id
                          ? 'Colando...'
                          : canAfford
                            ? `Colar por ${item.price} ⭐`
                            : `Faltam ${item.price - student.stars} ⭐`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        categories.map((cat) => (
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
                            Conquistado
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
                              : 'bg-slate-100 text-slate-400 shadow-none'
                          }`}
                        >
                          {busyId === item.id ? 'Trocando...' : canAfford ? 'Trocar ⭐' : 'Junte ⭐'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
