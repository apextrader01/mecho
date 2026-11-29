'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '../lib/api';
import {
  X,
  Star,
  Camera,
  CheckCircle2,
  ShieldCheck,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';

interface VerifiedReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'DISPATCH' | 'RFQ' | 'ORDER' | 'SUBSCRIPTION';
  targetId: string;
  serviceName: string;
  vendorName: string;
  onSuccess: () => void;
}

export function VerifiedReviewModal({
  isOpen,
  onClose,
  targetType,
  targetId,
  serviceName,
  vendorName,
  onSuccess
}: VerifiedReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const remaining = 3 - photoUrls.length;
    Array.from(files).slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrls((prev) => [...prev.slice(0, 2), reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          targetType,
          targetId,
          rating,
          comment,
          photoUrls
        })
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || 'Failed to submit verified review');
      }
    } catch (err: any) {
      setError(err.message || 'Network error while submitting review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 mb-1">
              <ShieldCheck className="w-3 h-3" />
              Verified Customer Review
            </span>
            <h3 className="font-black text-lg text-slate-900 leading-tight">
              Rate {vendorName}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{serviceName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Star Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Your Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-xl hover:bg-amber-50 transition-transform active:scale-90"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-extrabold text-slate-700">
                {rating}/5
              </span>
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Share your real experience
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the quality, punctuality, or product?"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Real Photo Upload (up to 3) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                Add Real Work / Product Photos (Max 3)
              </label>
              <span className="text-[10px] text-slate-400 font-semibold">
                {photoUrls.length}/3 added
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {photoUrls.map((url, idx) => (
                <div key={idx} className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 group">
                  <img src={url} alt={`Review ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {photoUrls.length < 3 && (
                <label className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-400 hover:bg-orange-50/40 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-slate-500">
                  <Camera className="w-5 h-5 text-orange-500" />
                  <span className="text-[10px] font-bold">Add Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </label>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 disabled:opacity-50 text-white font-black text-xs shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Publishing Review...' : 'Submit Verified Review'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

interface VendorReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendorId: string;
  vendorName: string;
}

export function VendorReviewsModal({ isOpen, onClose, vendorId, vendorName }: VendorReviewsModalProps) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !vendorId) return;
    setLoading(true);
    apiRequest(`/reviews/vendor/${vendorId}`)
      .then((res) => {
        if (res.success && res.reviews) {
          setReviews(res.reviews);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isOpen, vendorId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 mb-1">
              <ShieldCheck className="w-3 h-3" />
              100% Verified Bookings Only
            </span>
            <h3 className="font-black text-base text-slate-900">{vendorName} — Reviews</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">Loading verified reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 space-y-1">
              <ImageIcon className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-bold text-slate-600">No verified reviews yet.</p>
              <p>Reviews appear here only after a customer completes a real booking with this partner.</p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-xs text-slate-900">{rev.customer?.name || 'Verified Customer'}</span>
                    <span className="ml-2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Verified Purchase
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                </div>
                {rev.serviceName && (
                  <p className="text-[10px] font-semibold text-slate-500">Service: {rev.serviceName}</p>
                )}
                {rev.comment && <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>}
                {rev.photoUrls && rev.photoUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {rev.photoUrls.map((url: string, idx: number) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 block hover:opacity-90"
                      >
                        <img src={url} alt="Customer proof" className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
