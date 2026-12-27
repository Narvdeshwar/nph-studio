'use client';

import { useState } from 'react';
import { Bell, Check, CreditCard, ShieldCheck } from 'lucide-react';

interface SaasBillingPlanProps {
  storeCount: number;
}

export function SaasBillingPlan({ storeCount }: SaasBillingPlanProps) {
  const [selectedPlan, setSelectedPlan] = useState<'retail' | 'hospital'>('hospital');
  const [whatsappReminders, setWhatsappReminders] = useState(true);
  const [emailReminders, setEmailReminders] = useState(true);

  const plans = [
    {
      id: 'retail' as const,
      name: 'Retail Chemist Plan',
      price: '₹499',
      period: '/ month per store',
      features: [
        'Login-free UP FSDA Public Portal',
        'Form 20 & Form 21 Licence Display',
        'Pharmacist Photo & UPPC Verification',
        'Weekly .XLSX / .CSV Stock Sync',
        'Printable Counter QR Standee',
      ],
    },
    {
      id: 'hospital' as const,
      name: 'Hospital & Multi-Store Plan',
      price: '₹1,499',
      period: '/ month (up to 5 outlets)',
      features: [
        'Everything in Retail Chemist Plan',
        'Hospital PTR / PTC / MRP Price Matrix',
        'Multi-Shift Pharmacist Roster',
        'Automated Day-6 WhatsApp Stock Reminders',
        '7-Day Inspection Audit History Export',
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-emerald-600" />
          Subscription &amp; Automated Alerts
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your SaaS plan ({storeCount} active pharmacy outlets) and 7-day compliance reminders.
        </p>
      </div>

      {/* Plans */}
      <div className="grid gap-5 md:grid-cols-2">
        {plans.map((plan) => {
          const isCurrent = selectedPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border bg-white p-6 transition ${
                isCurrent ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                {isCurrent && (
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Active Plan
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                <span className="text-xs text-slate-500">{plan.period}</span>
              </div>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setSelectedPlan(plan.id)}
                className={`mt-6 w-full rounded-xl py-2.5 text-xs font-semibold cursor-pointer transition ${
                  isCurrent
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {isCurrent ? 'Current Active Plan' : 'Switch to This Plan'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Automated Weekly Reminder Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">
            7-Day Stock Update Reminders (Prevent Show-Cause Notices)
          </h3>
        </div>

        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-900 text-xs">WhatsApp Reminder on Day 6</div>
              <div className="text-xs text-slate-500">
                Automatically notify the store manager if weekly stock has not been synced in 6 days.
              </div>
            </div>
            <input
              type="checkbox"
              checked={whatsappReminders}
              onChange={(e) => setWhatsappReminders(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-900 text-xs">Email Compliance Digest</div>
              <div className="text-xs text-slate-500">
                Weekly PDF summary of all outlets&apos; inspection readiness scores.
              </div>
            </div>
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(e) => setEmailReminders(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          All portals stay live 24×7 with automatic weekly audit logs.
        </div>
      </div>
    </div>
  );
}
