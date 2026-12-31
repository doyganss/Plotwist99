import React from 'react';

const CARD_DECKS = [
  { id: 'truth', label: 'Truth', image: '/assets/cards/card-truth.jpg' },
  { id: 'joker', label: 'Joker', image: '/assets/cards/card-joker.jpg' },
  { id: 'dare', label: 'Dare', image: '/assets/cards/card-dare.jpg' },
];

/**
 * Area bawah: 3 dek kartu (gambar kartu asli) — Truth, Joker, Dare.
 * Dek yang sesuai warna petak pendaratan akhir menyala/berdenyut dan bisa diklik.
 */
export default function CardDeckBar({ highlightedDeck = null, onSelectDeck }) {
  return (
    <section aria-label="Dek Kartu Tantangan" className="w-full px-[8.8%] mt-[5.4%]">
      <div className="grid grid-cols-3 gap-[11.2%]">
        {CARD_DECKS.map((deck) => {
          const isHighlighted = highlightedDeck === deck.id;
          const isDimmed = Boolean(highlightedDeck && !isHighlighted);

          return (
            <button
              key={deck.id}
              type="button"
              disabled={!isHighlighted}
              onClick={() => {
                if (isHighlighted) onSelectDeck?.(deck.id);
              }}
              aria-label={isHighlighted ? `Ambil Kartu ${deck.label} sekarang` : `Dek Kartu ${deck.label}`}
              style={{ aspectRatio: '750 / 1050' }}
              className={`relative w-full overflow-hidden select-none transition-all duration-200 ${
                isHighlighted
                  ? 'animate-deck-pulse cursor-pointer z-20 ring-4 ring-white'
                  : isDimmed
                    ? 'opacity-45 scale-[0.97] cursor-default shadow-[0_6px_14px_rgba(18,10,84,0.18)]'
                    : 'cursor-default shadow-[0_8px_20px_rgba(18,10,84,0.22)]'
              }`}
            >
              <img
                src={deck.image}
                alt={deck.label}
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              {isHighlighted && (
                <span className="absolute top-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-white text-slate-950 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wide whitespace-nowrap shadow-md">
                  Klik Ambil!
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
