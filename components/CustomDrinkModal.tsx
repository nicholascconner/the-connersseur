'use client';

import { useState } from 'react';
import Sheet, { QuantityStepper } from './Sheet';

interface CustomDrinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, description: string, quantity: number) => void;
}

export default function CustomDrinkModal({ isOpen, onClose, onAdd }: CustomDrinkModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const close = () => {
    setError('');
    onClose();
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Give it a name, even a rough one.');
      return;
    }
    onAdd(name.trim(), description.trim(), quantity);
    setName('');
    setDescription('');
    setQuantity(1);
    close();
  };

  if (!isOpen) return null;

  return (
    <Sheet
      title="Something off the menu"
      subtitle="Don't see it? Tell the bartender what you're in the mood for."
      onClose={close}
      footer={
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-[52px] rounded-2xl bg-brick text-paper-card font-semibold text-base hover:bg-brick-dark"
        >
          Add to my order
        </button>
      }
    >
      <div className="mt-3 space-y-4">
        <div>
          <label htmlFor="custom-name" className="field-label">What should we call it?</label>
          <input
            id="custom-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="e.g. Long Island Iced Tea"
            className="field"
            aria-invalid={!!error}
            aria-describedby={error ? 'custom-name-error' : undefined}
          />
          {error && <p id="custom-name-error" className="mt-1.5 text-sm text-brick">{error}</p>}
        </div>
        <div>
          <label htmlFor="custom-description" className="field-label">How would you like it?</label>
          <textarea
            id="custom-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Spirit, sweet or tart, anything you'd like in or out…"
            className="field py-3"
            rows={3}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="field-label mb-0">How many?</span>
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </div>
      </div>
    </Sheet>
  );
}
