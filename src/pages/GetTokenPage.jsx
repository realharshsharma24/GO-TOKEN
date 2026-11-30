import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Ticket,
  Users,
} from 'lucide-react';
import { useQueue } from '../hooks/useQueue';
import { ServiceCard } from '../components/ServiceCard';
import { StatusBadge } from '../components/StatusBadge';
import { QueueProgress } from '../components/QueueProgress';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatTokenNumber, formatWaitTime } from '../utils/formatters';

export function GetTokenPage() {
  const { services, getQueue, getMetrics, visitorDetails, actions } = useQueue();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialServiceId = searchParams.get('service');
  const [selectedServiceId, setSelectedServiceId] = useState(() =>
    initialServiceId && services.some((s) => s.id === initialServiceId)
      ? initialServiceId
      : null
  );
  const [step, setStep] = useState(() =>
    initialServiceId && services.some((s) => s.id === initialServiceId)
      ? 'confirm'
      : 'select'
  );
  const [issuedTokenId, setIssuedTokenId] = useState(null);
  const [replacePromptOpen, setReplacePromptOpen] = useState(false);

  useEffect(() => {
    const paramId = searchParams.get('service');
    if (paramId && services.some((s) => s.id === paramId)) {
      setSelectedServiceId(paramId);
      setStep('confirm');
    }
  }, [searchParams, services]);

  const hasActiveVisitor =
    visitorDetails &&
    (visitorDetails.token.status === 'waiting' ||
      visitorDetails.token.status === 'serving');

  const selectedService = services.find((s) => s.id === selectedServiceId) || null;
  const selectedQueue = selectedService ? getQueue(selectedService.id) : null;
  const selectedMetrics = selectedService ? getMetrics(selectedService.id) : null;

  const handleSelectService = (serviceId) => {
    setSelectedServiceId(serviceId);
    setStep('confirm');
  };

  const handleTakeToken = (replaceExisting = false) => {
    if (!selectedService) return;
    const result = actions.takeToken(selectedService.id, { replaceExisting });
    if (result.ok) {
      setIssuedTokenId(result.token.id);
      setReplacePromptOpen(false);
      setStep('issued');
    } else if (result.code === 'DUPLICATE_TOKEN') {
      setReplacePromptOpen(true);
    }
  };

  const isQueueBlocked =
    selectedQueue?.status === 'paused' || selectedQueue?.status === 'closed';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Step Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            Visitor Check-In
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {step === 'select'
              ? 'Select a service'
              : step === 'confirm'
                ? 'Confirm your queue'
                : 'Token generated'}
          </h1>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          {[
            { key: 'select', label: '1. Service' },
            { key: 'confirm', label: '2. Confirm' },
            { key: 'issued', label: '3. Token' },
          ].map((item, index) => {
            const isCurrent = step === item.key;
            const isDone =
              (step === 'confirm' && index === 0) ||
              (step === 'issued' && index < 2);
            return (
              <span
                key={item.key}
                className={`rounded-full px-3 py-1 ${
                  isCurrent
                    ? 'bg-slate-900 text-white'
                    : isDone
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                {item.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Active Token Notice */}
      {hasActiveVisitor && step !== 'issued' && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <Ticket className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-slate-900">
                You already hold active token{' '}
                <span className="font-mono">{visitorDetails.token.number}</span>
              </p>
              <p className="text-slate-600">
                {visitorDetails.service.name} ·{' '}
                {visitorDetails.isMyTurn
                  ? 'Currently serving you'
                  : `${visitorDetails.peopleAhead} ahead`}
              </p>
            </div>
          </div>
          <Link
            to="/queue"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            View My Token
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* STEP 1: Select Service */}
      {step === 'select' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              queue={getQueue(service.id)}
              metrics={getMetrics(service.id)}
              selected={selectedServiceId === service.id}
              onSelect={handleSelectService}
            />
          ))}
        </div>
      )}

      {/* STEP 2: Confirm */}
      {step === 'confirm' && selectedService && selectedQueue && selectedMetrics && (
        <div className="mx-auto max-w-lg">
          <button
            type="button"
            onClick={() => setStep('select')}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Choose a different service
          </button>

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  You&apos;re joining
                </span>
                <StatusBadge status={selectedQueue.status} />
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-slate-900">
                {selectedService.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {selectedService.description}
              </p>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    People waiting
                  </div>
                  <p className="mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
                    {selectedMetrics.waitingCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Estimated wait
                  </div>
                  <p className="mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
                    {isQueueBlocked
                      ? 'Paused'
                      : selectedMetrics.waitingCount === 0 &&
                          !selectedMetrics.currentToken
                        ? 'Now'
                        : formatWaitTime(selectedMetrics.estimatedWaitForNewToken)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <span>Next token number</span>
                <span className="font-mono text-sm font-bold text-slate-900">
                  {formatTokenNumber(
                    selectedService.prefix,
                    selectedQueue.nextNumber
                  )}
                </span>
              </div>

              {isQueueBlocked && (
                <div
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    This queue is currently {selectedQueue.status}. Tokens cannot be issued until the operator resumes it.
                  </span>
                </div>
              )}

              <button
                type="button"
                disabled={isQueueBlocked}
                onClick={() => handleTakeToken(false)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                <Ticket className="h-5 w-5" aria-hidden="true" />
                Take Token
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Token Generated */}
      {step === 'issued' && visitorDetails && (
        <div className="mx-auto max-w-lg">
          <div className="animate-token-pop overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md">
            <div className="flex items-center gap-2.5 border-b border-emerald-100 bg-emerald-50 px-6 py-4 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <span>You&apos;re in the {visitorDetails.service.name} queue</span>
            </div>

            <div className="px-6 py-8 text-center sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Your Token
              </p>
              <p className="mt-2 font-mono text-6xl font-extrabold tracking-tight text-slate-900 sm:text-7xl tabular-nums">
                {visitorDetails.token.number}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">People ahead</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                    {visitorDetails.peopleAhead}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Estimated wait</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                    {visitorDetails.peopleAhead === 0
                      ? 'Next up'
                      : formatWaitTime(visitorDetails.estimatedWaitMinutes)}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <QueueProgress
                  peopleAhead={visitorDetails.peopleAhead}
                  isServing={visitorDetails.isMyTurn}
                />
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate('/queue')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-600"
                >
                  Open Live Queue Tracker
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {issuedTokenId && (
            <p className="mt-4 text-center text-xs text-slate-500">
              Your token is saved locally — refreshing this browser keeps your place in line.
            </p>
          )}
        </div>
      )}

      <ConfirmDialog
        open={replacePromptOpen}
        variant="primary"
        title="Replace your active token?"
        description={
          hasActiveVisitor
            ? `You currently hold token ${visitorDetails.token.number} for ${visitorDetails.service.name}. Joining ${selectedService?.name} will cancel your previous token.`
            : ''
        }
        confirmLabel="Cancel Previous & Take New"
        cancelLabel="Keep Existing Token"
        onConfirm={() => handleTakeToken(true)}
        onCancel={() => setReplacePromptOpen(false)}
      />
    </div>
  );
}
