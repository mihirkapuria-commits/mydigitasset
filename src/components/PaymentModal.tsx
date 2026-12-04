import React, { useState, useEffect } from 'react';
import { X, Copy, Check, AlertCircle } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
  token: string;
  userId: number;
}

interface PaymentSettings {
  accountName: string;
  accountNumber: string;
  bankName: string;
  upiId: string;
  upiQrCode: string;
  internationalBeneficiaryName: string;
  internationalBankName: string;
  internationalAccountNumber: string;
  internationalIban: string;
  internationalSwiftBic: string;
  internationalBankAddress: string;
  internationalRoutingCode: string;
  internationalCurrency: string;
  internationalPaymentInstructions: string;
  monthlyPrice: number;
  annualBasePrice: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onSubmitted,
  token,
  userId
}) => {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    setError('');
    setSuccess(false);
    setUtr('');
    setSettings(null);
    setSettingsLoading(true);

    async function fetchSettings() {
      try {
        const response = await fetch('/api/settings', {
          cache: 'no-store'
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Unable to load payment details.'
          );
        }

        const requiredValues = [
          data.monthlyPrice,
          data.annualBasePrice,
          data.gstRate,
          data.gstAmount,
          data.totalAmount
        ];

        if (
          requiredValues.some(
            value => value === null ||
              value === undefined ||
              !Number.isFinite(Number(value))
          )
        ) {
          throw new Error(
            'Pricing information is incomplete. Please contact the administrator.'
          );
        }

        if (
          Number(data.monthlyPrice) <= 0 ||
          Number(data.annualBasePrice) <= 0 ||
          Number(data.gstRate) < 0 ||
          Number(data.gstRate) > 100 ||
          Number(data.gstAmount) < 0 ||
          Number(data.totalAmount) <= 0
        ) {
          throw new Error(
            'The pricing information is invalid. Please contact the administrator.'
          );
        }

        if (!cancelled) {
          setSettings({
            accountName: data.accountName || '',
            accountNumber: data.accountNumber || '',
            bankName: data.bankName || '',
            upiId: data.upiId || '',
            upiQrCode: data.upiQrCode || '',
            internationalBeneficiaryName: data.internationalBeneficiaryName || '',
            internationalBankName: data.internationalBankName || '',
            internationalAccountNumber: data.internationalAccountNumber || '',
            internationalIban: data.internationalIban || '',
            internationalSwiftBic: data.internationalSwiftBic || '',
            internationalBankAddress: data.internationalBankAddress || '',
            internationalRoutingCode: data.internationalRoutingCode || '',
            internationalCurrency: data.internationalCurrency || '',
            internationalPaymentInstructions: data.internationalPaymentInstructions || '',
            monthlyPrice: Number(data.monthlyPrice),
            annualBasePrice: Number(data.annualBasePrice),
            gstRate: Number(data.gstRate),
            gstAmount: Number(data.gstAmount),
            totalAmount: Number(data.totalAmount)
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load payment details. Please try again later.'
          );
        }
      } finally {
        if (!cancelled) {
          setSettingsLoading(false);
        }
      }
    }

    fetchSettings();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const upiId = settings?.upiId || '';
  const hasInternationalBankDetails = Boolean(settings && [
    settings.internationalBeneficiaryName, settings.internationalBankName,
    settings.internationalAccountNumber, settings.internationalIban,
    settings.internationalSwiftBic, settings.internationalBankAddress,
    settings.internationalRoutingCode, settings.internationalCurrency
  ].some(value => value.trim()));

  const pricingAvailable = Boolean(
    settings &&
    Number.isFinite(settings.annualBasePrice) &&
    Number.isFinite(settings.gstRate) &&
    Number.isFinite(settings.gstAmount) &&
    Number.isFinite(settings.totalAmount)
  );

  const handleCopyUpi = async () => {
    if (!upiId) return;

    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(
        'Unable to copy the UPI ID. Please copy it manually.'
      );
    }
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUtr = utr.trim();

    if (!cleanUtr) {
      setError('Please enter your UTR/reference number.');
      return;
    }

    if (cleanUtr.length < 6 || cleanUtr.length > 100) {
      setError('Please enter a valid UTR/reference number.');
      return;
    }

    if (!userId || !token) {
      setError(
        'Your login session is missing. Please sign in again.'
      );
      return;
    }

    if (!pricingAvailable) {
      setError(
        'Pricing information is unavailable. Please try again later.'
      );
      return;
    }

    if (!upiId && !settings?.upiQrCode && !hasInternationalBankDetails) {
      setError(
        'Payment details have not been configured by the administrator.'
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/submit-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          utrNumber: cleanUtr
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to submit payment reference.'
        );
      }

      setSuccess(true);
      setUtr('');

      window.setTimeout(() => {
        onSubmitted();
        onClose();
      }, 2000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit payment reference.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100 my-8">

        <button
          onClick={onClose}
          title="Close window"
          className="absolute top-6 right-6 p-2.5 text-slate-500 hover:text-red-600 rounded-full bg-slate-100 hover:bg-red-50 transition-colors shadow-sm flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-2 mb-6">
          <h3 className="text-2xl font-extrabold text-slate-900">
            Annual Subscription Payment
          </h3>

          <p className="text-sm text-slate-600">
            Make your payment using the available payment method and submit the
            bank transfer reference number. No screenshot, file or payment-proof
            upload is required.
          </p>
        </div>

        {/* DYNAMIC PRICING */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-6 space-y-3">

          {settingsLoading && (
            <p className="text-sm text-slate-500">
              Loading current subscription price...
            </p>
          )}

          {!settingsLoading && pricingAvailable && settings && (
            <>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Monthly price per category</span>
                <span className="font-mono font-semibold">
                  ₹{settings.monthlyPrice.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Annual Subscription (12 months)</span>
                <span className="font-mono font-semibold">
                  ₹{settings.annualBasePrice.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-slate-600 pb-2 border-b border-slate-200">
                <span>GST ({settings.gstRate}%)</span>
                <span className="font-mono font-semibold">
                  ₹{settings.gstAmount.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold text-slate-900 pt-1">
                <span>Total Payable Amount</span>
                <span className="font-mono text-indigo-600">
                  ₹{settings.totalAmount.toFixed(2)}
                </span>
              </div>
            </>
          )}

          {!settingsLoading && !pricingAvailable && (
            <p className="text-sm text-red-600">
              Pricing information is unavailable. Payment cannot
              proceed until the administrator resolves this issue.
            </p>
          )}
        </div>

        {/* PAYMENT DETAILS */}
        <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100 mb-6 space-y-4">

          {settingsLoading ? (
            <p className="text-xs text-slate-500">
              Loading payment details...
            </p>
          ) : (upiId || settings?.upiQrCode || hasInternationalBankDetails) ? (
            <>
              {settings?.upiQrCode && (
                <div className="flex flex-col items-center gap-2 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Scan UPI QR Code</span>
                  <img src={settings.upiQrCode} alt="UPI payment QR code" className="w-52 h-52 object-contain rounded-xl border border-indigo-100 bg-white p-2" />
                </div>
              )}
              {upiId && <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Official UPI ID
                  </span>

                  <p className="text-lg font-mono font-bold text-slate-900 mt-0.5">
                    {upiId}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-xl text-xs font-semibold hover:bg-indigo-50 transition-colors shadow-sm"
                >
                  {copied
                    ? <Check className="w-3.5 h-3.5 text-emerald-600" />
                    : <Copy className="w-3.5 h-3.5" />}

                  {copied ? 'Copied' : 'Copy UPI'}
                </button>
              </div>}

              {hasInternationalBankDetails && settings && (
                <div className="pt-3 border-t border-indigo-100 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700">International Bank Transfer (SWIFT / Wire)</h4>
                  <div className="grid grid-cols-1 gap-1 text-xs text-slate-700">
                    {[
                      ['Beneficiary / Business Name', settings.internationalBeneficiaryName],
                      ['Bank Name', settings.internationalBankName],
                      ['Account Number', settings.internationalAccountNumber],
                      ['IBAN', settings.internationalIban],
                      ['SWIFT / BIC', settings.internationalSwiftBic],
                      ['Bank Address', settings.internationalBankAddress],
                      ['Routing / Sort / ABA Code', settings.internationalRoutingCode],
                      ['Accepted Currency', settings.internationalCurrency]
                    ].filter(([, value]) => String(value || '').trim()).map(([label, value]) => (
                      <p key={label}><strong>{label}:</strong> {value}</p>
                    ))}
                  </div>
                  {settings.internationalPaymentInstructions && (
                    <p className="text-xs text-slate-600 whitespace-pre-wrap">{settings.internationalPaymentInstructions}</p>
                  )}
                  <p className="text-[11px] text-slate-500">Check the applicable transfer fees and exchange rate with the sending bank before making an international transfer.</p>
                </div>
              )}
              {settings && (upiId || settings.upiQrCode) && (
                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-indigo-100">
                  <p className="font-semibold text-slate-700">
                    Payment Instructions:
                  </p>

                  <p>
                    1. Open your UPI app (GPay, PhonePe, Paytm or BHIM).
                  </p>

                  <p>
                    2. Transfer exactly ₹{settings.totalAmount.toFixed(2)}.
                  </p>

                  <p>
                    3. Enter the UTR/reference number below.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              The administrator has not configured UPI payment
              details yet. Payment submission is unavailable until
              those details are configured.
            </div>
          )}
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border-2 border-red-300 text-red-900 text-sm font-semibold flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
            Your UTR/reference number has been submitted successfully
            for administrator verification.
          </div>
        )}

        {/* UTR SUBMISSION FORM */}
        <form onSubmit={handleSubmitUtr} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              UTR / Reference Number *
            </label>

            <input
              type="text"
              required
              value={utr}
              onChange={e => setUtr(e.target.value)}
              placeholder="Enter your payment reference number"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={
              loading ||
              success ||
              settingsLoading ||
              !pricingAvailable ||
              !(upiId || settings?.upiQrCode || hasInternationalBankDetails)
            }
            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors text-sm shadow-md mt-4 disabled:opacity-50"
          >
            {loading
              ? 'Submitting...'
              : 'Submit UTR Reference'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors text-xs mt-2"
          >
            Exit
          </button>
        </form>
      </div>
    </div>
  );
};
