'use client';

import React, { useEffect, useState } from 'react';
import { BIKES, type BikeId, type FinishId, getBikeById } from '@/data/bikes';
import { closeBooking, subscribeBooking, type BookingOpenDetail } from '@/lib/booking';
import { lockScroll, unlockScroll } from '@/lib/scroll';
import { Button, IconButton } from './Button';
import './BookingModal.css';

type BookingType = 'test-ride' | 'visit' | 'quote';

const TIME_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '05:30 PM', '06:30 PM'];
const VISIT_PURPOSES = [
  'View Colors Live',
  'Finance / EMI Desk',
  'Exchange Valuation',
  'Gear & Accessories',
];
const TENURES = [12, 24, 36, 48] as const;

function calcEMI(principal: number, annualRate: number, months: number): number {
  const r = annualRate / 12 / 100;
  if (r === 0 || principal <= 0) return Math.max(0, Math.round(principal / months));
  const f = Math.pow(1 + r, months);
  return Math.round((principal * r * f) / (f - 1));
}

function fmtINR(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function BookingModal() {
  const [openState, setOpenState] = useState<BookingOpenDetail | null>(null);
  const [bookingType, setBookingType] = useState<BookingType>('test-ride');
  const [bikeId, setBikeId] = useState<BikeId>('mt-15-v2');
  const [finishId, setFinishId] = useState<FinishId>('ice-fluo');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [exchange, setExchange] = useState(false);
  const [includeAccessories, setIncludeAccessories] = useState(true);
  const [visitPurposes, setVisitPurposes] = useState<string[]>(['View Colors Live']);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [tenure, setTenure] = useState<number>(36);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [refId, setRefId] = useState<string | null>(null);

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    return subscribeBooking((detail) => {
      setOpenState(detail);
      if (detail) {
        if (detail.bikeId) {
          const b = getBikeById(detail.bikeId);
          setBikeId(b.id);
          setFinishId(detail.finishId || b.variants[0]?.finishId || b.defaultFinish);
        }
        if (detail.type) setBookingType(detail.type);
        setRefId(null);
        setError('');
        lockScroll();
      } else {
        unlockScroll();
      }
    });
  }, []);

  useEffect(() => {
    if (!openState) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBooking();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openState]);

  if (!openState) return null;

  const bike = getBikeById(bikeId);
  const activeVariant =
    bike.variants.find((v) => v.finishId === finishId) || bike.variants[0];

  // Realistic Tamil Nadu (Erode / Sathyamangalam TN-36) On-Road Breakdown
  const exShowroom = bike.price;
  const rtoTax = Math.round(exShowroom * (exShowroom > 200000 ? 0.12 : 0.08));
  const insurance = Math.round(exShowroom > 250000 ? 18500 : 10800);
  const accessories = includeAccessories ? 2500 : 0;
  const exchangeBonus = exchange ? 10000 : 0;
  const onRoadTotal = exShowroom + rtoTax + insurance + accessories - exchangeBonus;

  const downPayment = Math.round((onRoadTotal * downPaymentPct) / 100);
  const loanAmount = Math.max(0, onRoadTotal - downPayment);
  const monthlyEmi = calcEMI(loanAmount, 9.5, tenure);

  const togglePurpose = (p: string) => {
    setVisitPurposes((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
  };

  const handleBikeChange = (nextId: BikeId) => {
    const b = getBikeById(nextId);
    setBikeId(b.id);
    setFinishId(b.variants[0]?.finishId || b.defaultFinish);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (bookingType !== 'quote' && !date) {
      setError('Please pick a preferred date.');
      return;
    }
    setError('');
    const code = Math.floor(1000 + Math.random() * 9000);
    setRefId(`YAM-SAT-${code}`);
  };

  const typeLabel =
    bookingType === 'test-ride'
      ? 'Test Ride'
      : bookingType === 'visit'
        ? 'Showroom Visit'
        : 'On-Road Quote';

  const whatsappText = refId
    ? encodeURIComponent(
        `Hi SS Bikez Yamaha (Sathyamangalam),\n` +
          `Request: ${typeLabel}\n` +
          `Ref ID: ${refId}\n` +
          `Name: ${fullName.trim()}\n` +
          `Phone: +91 ${phone.replace(/\D/g, '')}\n` +
          `Bike: ${bike.name} (${activeVariant.name})\n` +
          (bookingType === 'quote'
            ? `Est. On-Road (TN): ${fmtINR(onRoadTotal)}\nDown Payment (${downPaymentPct}%): ${fmtINR(downPayment)}\nEst. EMI: ${fmtINR(monthlyEmi)}/mo for ${tenure} months\nExchange bonus: ${exchange ? 'Yes (-₹10,000)' : 'No'}`
            : `Date: ${date} at ${slot}\n` +
              (bookingType === 'visit' ? `Purpose: ${visitPurposes.join(', ')}\n` : '') +
              `Exchange bike: ${exchange ? 'Yes' : 'No'}`) +
          (notes.trim() ? `\nNotes: ${notes.trim()}` : '')
      )
    : '';

  return (
    <div
      className="bk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Yamaha Dealership Booking"
      onClick={closeBooking}
    >
      <div className="bk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bk-head">
          <div>
            <span className="bk-kicker">SS BIKEZ YAMAHA · SATHYAMANGALAM (TN-36)</span>
            <h2 className="bk-title">
              {refId
                ? `${typeLabel} Confirmed`
                : bookingType === 'quote'
                  ? 'Instant On-Road Quote'
                  : bookingType === 'visit'
                    ? 'Schedule Showroom Visit'
                    : 'Book Your Test Ride'}
            </h2>
          </div>
          <IconButton variant="light" aria-label="Close booking dialog" onClick={closeBooking}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </IconButton>
        </div>

        {refId ? (
          <div className="bk-success">
            <div className="bk-check" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <p className="bk-success-sub">
              {bookingType === 'quote' ? (
                <>
                  Your personalized <strong>TN-36 On-Road Quote</strong> is ready. Send it to{' '}
                  <strong>SS Bikez Yamaha, Sathyamangalam</strong> on WhatsApp to lock your offer.
                </>
              ) : (
                <>
                  Your <strong>{typeLabel}</strong> is reserved at{' '}
                  <strong>SS Bikez Yamaha, Sathyamangalam</strong>. Our advisor will call to confirm.
                </>
              )}
            </p>

            <div className="bk-ref-card">
              <span>REFERENCE ID</span>
              <strong>{refId}</strong>
            </div>

            <div className="bk-summary-grid">
              <div>
                <span>Model &amp; Color</span>
                <strong>
                  {bike.name} — {activeVariant.name}
                </strong>
              </div>
              <div>
                <span>Customer</span>
                <strong>
                  {fullName.trim()} (+91 {phone.replace(/\D/g, '')})
                </strong>
              </div>
              {bookingType === 'quote' ? (
                <>
                  <div>
                    <span>Est. On-Road Price</span>
                    <strong className="bk-cyan">{fmtINR(onRoadTotal)}</strong>
                  </div>
                  <div>
                    <span>EMI Plan ({tenure} mo)</span>
                    <strong className="bk-cyan">
                      {fmtINR(monthlyEmi)}/mo · {fmtINR(downPayment)} down
                    </strong>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span>Date &amp; Time</span>
                    <strong>
                      {date} · {slot}
                    </strong>
                  </div>
                  <div>
                    <span>{bookingType === 'visit' ? 'Visit Purpose' : 'Booking Type'}</span>
                    <strong>
                      {bookingType === 'visit' ? visitPurposes.join(', ') : typeLabel}
                    </strong>
                  </div>
                </>
              )}
            </div>

            <div className="bk-success-actions">
              <a
                href={`https://wa.me/917094346999?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bk-wa-btn"
              >
                {bookingType === 'quote' ? 'Get PDF Quote on WhatsApp' : 'Confirm on WhatsApp'}
              </a>
              <Button label="Done" variant="blue" onClick={closeBooking} />
            </div>
          </div>
        ) : (
          <div className="bk-grid">
            {/* Left Dynamic Panel */}
            <div className="bk-preview">
              <div className="bk-preview-img-wrap">
                <img
                  src={activeVariant.image}
                  alt={`${bike.name} in ${activeVariant.name}`}
                  onError={(e) => {
                    e.currentTarget.src = bike.fallbackImage;
                  }}
                />
                <span className={`bike-badge bike-badge--${bike.accent} bk-preview-badge`}>
                  {bike.category}
                </span>
              </div>

              <div className="bk-preview-info">
                <h3>{bike.name}</h3>
                <p>{activeVariant.name}</p>
                <div className="bk-preview-price">
                  <div>
                    <span>{bookingType === 'quote' ? 'Est. On-Road (TN)' : 'Ex-showroom'}</span>
                    <strong>{fmtINR(bookingType === 'quote' ? onRoadTotal : exShowroom)}</strong>
                  </div>
                  <div className="bk-preview-emi">
                    <span>Est. EMI ({tenure} mo)</span>
                    <strong>{fmtINR(monthlyEmi)}/mo</strong>
                  </div>
                </div>
              </div>

              {bookingType === 'quote' ? (
                <div className="bk-quote-card">
                  <div className="bk-quote-title">TN-36 On-Road Price Breakup</div>
                  <div className="bk-quote-row">
                    <span>Ex-Showroom Price</span>
                    <strong>{fmtINR(exShowroom)}</strong>
                  </div>
                  <div className="bk-quote-row">
                    <span>RTO &amp; Road Tax (TN)</span>
                    <strong>{fmtINR(rtoTax)}</strong>
                  </div>
                  <div className="bk-quote-row">
                    <span>1+4 Yr Insurance</span>
                    <strong>{fmtINR(insurance)}</strong>
                  </div>
                  {includeAccessories && (
                    <div className="bk-quote-row">
                      <span>Standard Kit &amp; Plate</span>
                      <strong>{fmtINR(accessories)}</strong>
                    </div>
                  )}
                  {exchange && (
                    <div className="bk-quote-row is-discount">
                      <span>Exchange Bonus</span>
                      <strong>− {fmtINR(exchangeBonus)}</strong>
                    </div>
                  )}
                  <div className="bk-quote-total">
                    <span>Est. On-Road Total</span>
                    <strong>{fmtINR(onRoadTotal)}</strong>
                  </div>
                </div>
              ) : bookingType === 'visit' ? (
                <div className="bk-visit-perks">
                  <div className="bk-quote-title">Blue Square Visit Experience</div>
                  <div className="bk-perk-grid">
                    <span>✦ Dedicated Sales Advisor</span>
                    <span>✦ Live Color Inspection</span>
                    <span>✦ Instant Finance Desk</span>
                    <span>✦ Complimentary Lounge</span>
                  </div>
                  <div className="bk-dealer-actions">
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=SS+Bikez+Yamaha+Sathyamangalam+Tamil+Nadu"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bk-mini-link"
                    >
                      Open in Maps ↗
                    </a>
                    <a href="tel:+917094346999" className="bk-mini-link">
                      Call Showroom
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="bk-dealer-box">
                <strong>SS Bikez — Authorized Yamaha Dealer</strong>
                <span>Erode–Gobi Main Road, Near Federal Bank, Sathyamangalam – 638402</span>
                <span>+91 70943 46999 · Mon–Sat 9:30am–8pm</span>
              </div>
            </div>

            {/* Right Interactive Form */}
            <form className="bk-form" onSubmit={handleSubmit} noValidate>
              <div className="bk-type-tabs" role="tablist" aria-label="Booking type">
                {(
                  [
                    { id: 'test-ride', label: 'Test Ride' },
                    { id: 'visit', label: 'Showroom Visit' },
                    { id: 'quote', label: 'On-Road Quote' },
                  ] as { id: BookingType; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={bookingType === t.id}
                    className={`bk-type-btn ${bookingType === t.id ? 'is-active' : ''}`}
                    onClick={() => setBookingType(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="bk-row">
                <label className="bk-field">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vignesh K"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </label>
                <label className="bk-field">
                  <span>Mobile Number *</span>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit number"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </label>
              </div>

              <div className="bk-row">
                <label className="bk-field">
                  <span>Select Yamaha Model</span>
                  <select
                    value={bikeId}
                    onChange={(e) => handleBikeChange(e.target.value as BikeId)}
                  >
                    {BIKES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {b.priceFormatted}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="bk-field">
                  <span>Color Variant</span>
                  <select
                    value={activeVariant.finishId}
                    onChange={(e) => setFinishId(e.target.value as FinishId)}
                  >
                    {bike.variants.map((v) => (
                      <option key={v.finishId} value={v.finishId}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Tab-specific rich controls */}
              {bookingType === 'quote' ? (
                <div className="bk-emi-box">
                  <div className="bk-emi-head">
                    <span>Down Payment ({downPaymentPct}%)</span>
                    <strong>{fmtINR(downPayment)}</strong>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={50}
                    step={5}
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="bk-slider"
                  />
                  <div className="bk-emi-tenure-row">
                    <span>Tenure (9.5% p.a.)</span>
                    <div className="bk-tenure-pills">
                      {TENURES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`bk-tenure-btn ${tenure === m ? 'is-active' : ''}`}
                          onClick={() => setTenure(m)}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="bk-check-row">
                    <input
                      type="checkbox"
                      checked={includeAccessories}
                      onChange={(e) => setIncludeAccessories(e.target.checked)}
                    />
                    <span>Include standard guard &amp; registration kit (+₹2,500)</span>
                  </label>
                </div>
              ) : (
                <>
                  <div className="bk-row">
                    <label className="bk-field">
                      <span>Preferred Date *</span>
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </label>
                    <label className="bk-field">
                      <span>Email (Optional)</span>
                      <input
                        type="email"
                        placeholder="you@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="bk-field">
                    <span>Preferred Time Slot</span>
                    <div className="bk-slots">
                      {TIME_SLOTS.map((ts) => (
                        <button
                          key={ts}
                          type="button"
                          className={`bk-slot-btn ${slot === ts ? 'is-active' : ''}`}
                          onClick={() => setSlot(ts)}
                        >
                          {ts}
                        </button>
                      ))}
                    </div>
                  </div>

                  {bookingType === 'visit' && (
                    <div className="bk-field">
                      <span>Purpose of Visit</span>
                      <div className="bk-purpose-grid">
                        {VISIT_PURPOSES.map((p) => {
                          const active = visitPurposes.includes(p);
                          return (
                            <button
                              key={p}
                              type="button"
                              className={`bk-purpose-chip ${active ? 'is-active' : ''}`}
                              onClick={() => togglePurpose(p)}
                            >
                              {active ? '✓ ' : ''}
                              {p}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              <label className="bk-check-row">
                <input
                  type="checkbox"
                  checked={exchange}
                  onChange={(e) => setExchange(e.target.checked)}
                />
                <span>Exchange my existing bike (up to ₹10,000 bonus)</span>
              </label>

              <label className="bk-field">
                <span>Notes (Optional)</span>
                <input
                  type="text"
                  placeholder={
                    bookingType === 'quote'
                      ? 'Preferred bank, GST invoice, helmet size...'
                      : 'Questions for our showroom advisor...'
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>

              {error && <div className="bk-error">{error}</div>}

              <Button
                type="submit"
                label={
                  bookingType === 'quote'
                    ? `Generate Quote (${fmtINR(onRoadTotal)})`
                    : `Confirm ${typeLabel}`
                }
                variant="red"
                className="bk-submit"
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
