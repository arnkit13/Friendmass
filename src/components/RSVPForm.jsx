import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  PartyPopper,
  HeartHandshake,
} from 'lucide-react';
import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
} from '../lib/supabase';
import SpinWheel from './SpinWheel';

const MIN_DECLINE_WORDS = 20;
const MIN_UNIQUE_DECLINE_WORDS = 8;

const DESKTOP_DODGE_OFFSETS = [
  { x: 210, y: 90 },
  { x: -290, y: 145 },
  { x: 260, y: 205 },
  { x: -240, y: 115 },
];

const MOBILE_DODGE_OFFSETS = [
  { x: 26, y: 95 },
  { x: -28, y: 170 },
  { x: 30, y: 120 },
  { x: -24, y: 205 },
];

const DODGE_PROMPTS = [
  'Are you sure?',
  'Think about your friends',
  'Friendsmass won’t be the same without you!',
  'DIKAM KUYOG HAGBONG KA THIS SEM',
];

function isValidWord(rawToken) {
  const cleaned = rawToken.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
  if (!cleaned) return false;
  if (!/^[a-zA-Z]+(?:['’-][a-zA-Z]+)*$/.test(cleaned)) return false;

  const lettersOnly = cleaned.replace(/['’-]/g, '').toLowerCase();
  if (lettersOnly.length > 18) return false;
  if (!/[aeiouy]/.test(lettersOnly)) return false;
  if (/(.)\1{2,}/.test(lettersOnly)) return false;
  if (/[bcdfghjklmnpqrstvwxz]{5,}/.test(lettersOnly)) return false;
  if (/(.{2,})\1{2,}/.test(lettersOnly)) return false;

  if (lettersOnly.length >= 7) {
    const uniqueLetters = new Set(lettersOnly).size;
    if (uniqueLetters < Math.ceil(lettersOnly.length * 0.45)) {
      return false;
    }
  }

  return true;
}

function analyzeDeclineReason(text) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const validWords = tokens.filter(isValidWord);
  const uniqueValidWords = new Set(
    validWords.map((w) => w.replace(/[^a-zA-Z]/g, '').toLowerCase())
  );

  return {
    totalTokens: tokens.length,
    validCount: validWords.length,
    uniqueCount: uniqueValidWords.size,
    hasGibberish: tokens.length > validWords.length,
  };
}

export default function RSVPForm() {
  const [guestName, setGuestName] = useState('');
  const [validationError, setValidationError] = useState('');
  const [declineClicks, setDeclineClicks] = useState(0);
  const [declineReason, setDeclineReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const submittingRef = useRef(false);

  const showReasonBox = declineClicks >= 5;
  const reasonStats = analyzeDeclineReason(declineReason);
  const wordCount = reasonStats.validCount;
  const isCompactViewport =
    typeof window !== 'undefined' && window.innerWidth <= 600;
  const activeDodgeOffsets = isCompactViewport
    ? MOBILE_DODGE_OFFSETS
    : DESKTOP_DODGE_OFFSETS;

  const handleDeclineClick = () => {
    if (submittingRef.current || submittedRecord || isSubmitting) return;

    if (!showReasonBox) {
      setDeclineClicks((prev) => prev + 1);
      return;
    }

    handleSubmit('declined');
  };

  const handleSubmit = async (status) => {
    if (submittingRef.current || submittedRecord) return;

    const trimmedName = guestName.trim();
    if (!trimmedName) {
      setValidationError('Please enter your full name before responding.');
      return;
    }

    if (trimmedName.length < 2) {
      setValidationError('Please enter at least 2 characters for your name.');
      return;
    }

    if (status === 'declined') {
      if (reasonStats.hasGibberish) {
        setReasonError(
          'Please use real words only (no gibberish or random letters like "adadasdafas").'
        );
        return;
      }

      if (reasonStats.validCount < MIN_DECLINE_WORDS) {
        const remaining = MIN_DECLINE_WORDS - reasonStats.validCount;
        setReasonError(
          `Please write at least ${MIN_DECLINE_WORDS} real words explaining why (${remaining} more ${
            remaining === 1 ? 'word' : 'words'
          } needed).`
        );
        return;
      }

      if (reasonStats.uniqueCount < MIN_UNIQUE_DECLINE_WORDS) {
        setReasonError(
          'Please write a genuine explanation instead of repeating the same words.'
        );
        return;
      }
    }

    setValidationError('');
    setReasonError('');
    setSubmitError('');

    if (!isSupabaseConfigured || !supabase) {
      setSubmitError(SUPABASE_CONFIG_ERROR);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setActiveAction(status);

    try {
      const payload = {
        guest_name: trimmedName,
        status,
        ...(status === 'declined'
          ? { decline_reason: declineReason.trim() }
          : {}),
      };

      let { error } = await supabase.from('rsvps').insert([payload]);

      if (
        error &&
        status === 'declined' &&
        error.message?.toLowerCase().includes('decline_reason')
      ) {
        const fallback = await supabase
          .from('rsvps')
          .insert([{ guest_name: trimmedName, status }]);
        error = fallback.error;
      }

      if (error) {
        throw error;
      }

      setSubmittedRecord({
        guestName: trimmedName,
        status,
      });
    } catch (err) {
      setSubmitError(
        err?.message
          ? `We couldn't save your RSVP right now (${err.message}). Please try again.`
          : "We couldn't save your RSVP right now. Please try again in a moment."
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
      setActiveAction(null);
    }
  };

  if (submittedRecord) {
    const isAccepted = submittedRecord.status === 'accepted';
    return (
      <motion.section
        className="rsvp-section"
        aria-label="RSVP Confirmation"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="rsvp-confirmation">
          <div
            className={`confirmation-badge ${
              isAccepted
                ? 'confirmation-badge--accepted'
                : 'confirmation-badge--declined'
            }`}
          >
            {isAccepted ? (
              <PartyPopper size={32} aria-hidden="true" />
            ) : (
              <HeartHandshake size={32} aria-hidden="true" />
            )}
          </div>

          <h3 className="confirmation-title">
            {isAccepted ? 'Hooray! See You There!' : 'Response Received'}
          </h3>

          <p className="confirmation-message">
            {isAccepted
              ? `You're officially part of Friendsmass, ${submittedRecord.guestName}! We can't wait to celebrate with you!`
              : `Thank you for letting us know, ${submittedRecord.guestName}. You'll be missed!`}
          </p>

          <span
            className={`confirmation-status-pill ${
              isAccepted
                ? 'confirmation-status-pill--accepted'
                : 'confirmation-status-pill--declined'
            }`}
          >
            {isAccepted ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <XCircle size={16} aria-hidden="true" />
            )}
            {isAccepted ? 'RSVP: Accepted' : 'RSVP: Declined'}
          </span>

          {isAccepted && <SpinWheel guestName={submittedRecord.guestName} />}
        </div>
      </motion.section>
    );
  }

  return (
    <section className="rsvp-section" aria-labelledby="rsvp-heading">
      <h3 id="rsvp-heading" className="rsvp-heading">
        Let Us Know If You&apos;re Coming!
      </h3>
      <p className="rsvp-subheading">
        Enter your full name below and choose your response.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
        }}
        noValidate
      >
        <div className="rsvp-field-group">
          <label htmlFor="guest-name" className="rsvp-label">
            Guest Full Name
          </label>
          <input
            id="guest-name"
            name="guest_name"
            type="text"
            className={`rsvp-input ${validationError ? 'rsvp-input--error' : ''}`}
            placeholder="e.g., James Hope"
            value={guestName}
            onChange={(e) => {
              setGuestName(e.target.value);
              if (validationError) setValidationError('');
            }}
            disabled={isSubmitting}
            autoComplete="name"
            maxLength={100}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'guest-name-error' : undefined}
          />
          {validationError && (
            <span id="guest-name-error" className="rsvp-validation-msg" role="alert">
              {validationError}
            </span>
          )}
        </div>

        {declineClicks > 0 && !showReasonBox && (
          <p className="rsvp-dodge-hint" role="status" aria-live="polite">
            {DODGE_PROMPTS[(declineClicks - 1) % DODGE_PROMPTS.length]}
          </p>
        )}

        {showReasonBox && (
          <motion.div
            className="rsvp-field-group rsvp-reason-box"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rsvp-reason-header">
              <label htmlFor="decline-reason" className="rsvp-label">
                Why? Please explain why you can&apos;t make it
              </label>
              <span
                className={`rsvp-word-count ${
                  wordCount >= MIN_DECLINE_WORDS ? 'rsvp-word-count--valid' : ''
                }`}
              >
                {wordCount} / {MIN_DECLINE_WORDS} words
              </span>
            </div>
            <textarea
              id="decline-reason"
              name="decline_reason"
              rows={4}
              className={`rsvp-input rsvp-textarea ${
                reasonError ? 'rsvp-input--error' : ''
              }`}
              placeholder="Tell your friends why you have to miss Friendsmass (minimum 20 words)..."
              value={declineReason}
              onChange={(e) => {
                setDeclineReason(e.target.value);
                if (reasonError) setReasonError('');
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(reasonError)}
              aria-describedby={reasonError ? 'decline-reason-error' : undefined}
            />
            {reasonError && (
              <span id="decline-reason-error" className="rsvp-validation-msg" role="alert">
                {reasonError}
              </span>
            )}
          </motion.div>
        )}

        {submitError && (
          <div className="rsvp-error-banner" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="rsvp-actions">
          <button
            type="button"
            className="rsvp-btn rsvp-btn--accept"
            onClick={() => handleSubmit('accepted')}
            disabled={isSubmitting}
          >
            {isSubmitting && activeAction === 'accepted' ? (
              <>
                <Loader2 size={18} className="icon-spin" aria-hidden="true" />
                <span>SAVING RSVP...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>ACCEPT INVITATION</span>
              </>
            )}
          </button>

          <motion.button
            type="button"
            className="rsvp-btn rsvp-btn--decline"
            onClick={handleDeclineClick}
            disabled={isSubmitting}
            animate={
              declineClicks > 0 && !showReasonBox
                ? activeDodgeOffsets[(declineClicks - 1) % activeDodgeOffsets.length]
                : { x: 0, y: 0 }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          >
            {isSubmitting && activeAction === 'declined' ? (
              <>
                <Loader2 size={18} className="icon-spin" aria-hidden="true" />
                <span>SAVING RSVP...</span>
              </>
            ) : (
              <>
                <XCircle size={18} aria-hidden="true" />
                <span>SORRY, CAN&apos;T MAKE IT</span>
              </>
            )}
          </motion.button>
        </div>
      </form>
    </section>
  );
}
