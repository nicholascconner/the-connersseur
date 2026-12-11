'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart, CartProvider } from '@/lib/hooks/useCart';
import CartItem from '@/components/CartItem';
import NameAutocomplete from '@/components/NameAutocomplete';
import OrderConfirmationModal from '@/components/OrderConfirmationModal';
import { CreateOrderRequest } from '@/types';
import GuestPageHeader from '@/components/GuestPageHeader';

function CartContent() {
  const router = useRouter();
  const { items, itemCount, updateQuantity, updateNotes, removeFromCart, clearCart } = useCart();
  const [guestName, setGuestName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [groupName, setGroupName] = useState('');
  const [smsConsent, setSmsConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!guestName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (phoneNumber.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid phone number to receive text updates');
      return;
    }

    if (!smsConsent) {
      setError('Please agree to receive text notifications to place your order');
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setSubmitting(true);

    try {
      const orderRequest: CreateOrderRequest = {
        guest_name: guestName.trim(),
        phone_number: phoneNumber.trim(),
        sms_consent: smsConsent,
        group_name: groupName.trim() || undefined,
        items: items.map((item) => ({
          menu_item_id: item.menuItemId,
          item_name: item.name,
          quantity: item.quantity,
          notes: item.notes || undefined,
          is_custom: item.isCustom,
        })),
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderRequest),
      });

      if (!response.ok) {
        throw new Error('Failed to submit order');
      }

      const data = await response.json();

      localStorage.setItem('connerseur_last_name', guestName.trim());
      clearCart();

      setConfirmedOrderNumber(data.order.order_number || 0);
      setShowConfirmation(true);
      setSubmitting(false);
    } catch (err) {
      console.error('Error submitting order:', err);
      setError('Failed to submit order. Please try again.');
      setSubmitting(false);
    }
  };

  const fieldClass = 'field';

  return (
    <div className="min-h-screen pb-16">
      <GuestPageHeader title="Your order" note={items.length ? 'Almost there.' : undefined} />

      <div className="max-w-2xl mx-auto px-5 md:px-6 pt-6">
        {items.length === 0 ? (
          <div className="card-static p-10 text-center">
            <p className="font-hand text-3xl text-ink-muted mb-5">Nothing poured yet.</p>
            <Link href="/" className="btn-pill-burgundy">
              Back to the menu
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <section aria-labelledby="drinks-h" className="mb-8">
              <div className="flex items-baseline justify-between mb-3">
                <h2 id="drinks-h" className="font-display font-bold text-xl">
                  {itemCount} {itemCount === 1 ? 'drink' : 'drinks'}
                </h2>
                <Link href="/" className="text-[15px] font-medium text-brick py-2">+ Add more</Link>
              </div>
              <div className="flex flex-col gap-3">
                {items.map((item, index) => (
                  <CartItem
                    key={index}
                    item={item}
                    index={index}
                    onUpdateQuantity={updateQuantity}
                    onUpdateNotes={updateNotes}
                    onRemove={removeFromCart}
                  />
                ))}
              </div>
            </section>

            <section aria-labelledby="who-h" className="card-static p-5 md:p-7 mb-6">
              <h2 id="who-h" className="font-display font-bold text-xl mb-4">Who&apos;s it for?</h2>

              <div className="mb-5">
                <NameAutocomplete value={guestName} onChange={setGuestName} required />
              </div>

              <div className="mb-5">
                <label htmlFor="phone-number" className="field-label">
                  Phone number <span className="font-normal text-ink-muted">for a text when it&apos;s ready</span>
                </label>
                <input
                  type="tel"
                  id="phone-number"
                  autoComplete="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="(469) 555-1234"
                  required
                  className={fieldClass}
                />
                <div className="mt-3 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="sms-consent"
                    checked={smsConsent}
                    onChange={(e) => setSmsConsent(e.target.checked)}
                    className="mt-0.5 h-5 w-5 cursor-pointer accent-brick flex-shrink-0"
                  />
                  <label htmlFor="sms-consent" className="text-xs leading-relaxed text-ink-muted cursor-pointer">
                    I agree to receive text message notifications about my drink order status and updates from The Connerseur. Msg & data rates may apply. Reply STOP to opt out.{' '}
                    <Link href="/privacy" className="underline hover:text-ink">Privacy Policy</Link>
                    {' '}|{' '}
                    <Link href="/terms" className="underline hover:text-ink">Terms</Link>
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="group-name" className="field-label">
                  Group <span className="font-normal text-ink-muted">(optional)</span>
                </label>
                <input
                  type="text"
                  id="group-name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Smith Family, Birthday Party"
                  className={fieldClass}
                />
              </div>
            </section>

            {error && (
              <div role="alert" className="bg-[#F8E7E3] border border-[#E9C4BC] text-brick px-5 py-3.5 rounded-xl mb-5 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full h-14 rounded-2xl bg-brick text-paper-card font-semibold text-lg hover:bg-brick-dark disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? 'Sending to the bar…' : 'Send to the bar'}
            </button>

            <p className="text-sm text-ink-muted text-center mt-4">
              Your order goes straight to the bartender.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href="/" className="btn-pill-gold">Back to the menu</Link>
            </div>
          </form>
        )}

        <OrderConfirmationModal
          isOpen={showConfirmation}
          orderNumber={confirmedOrderNumber}
          onClose={() => {
            setShowConfirmation(false);
            router.push('/');
          }}
        />
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <CartProvider>
      <CartContent />
    </CartProvider>
  );
}
