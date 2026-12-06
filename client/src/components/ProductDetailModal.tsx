'use client';

import React, { useState } from 'react';
import { ArrowLeft, Share2, Plus, Minus, Store, ShoppingBag } from 'lucide-react';
import { parseProductSpecs } from '../lib/productSpecs';

interface ProductDetailModalProps {
  product: any;
  allProducts: any[];
  cart: Record<string, number>;
  onUpdateCart: (id: string, delta: number) => void;
  onSelectProduct: (prod: any) => void;
  onClose: () => void;
}

export default function ProductDetailModal({
  product,
  allProducts,
  cart,
  onUpdateCart,
  onSelectProduct,
  onClose
}: ProductDetailModalProps) {
  const [showAllNutrition, setShowAllNutrition] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);

  if (!product) return null;

  const specs = parseProductSpecs(product.description);
  const qty = cart[product.id] || 0;
  const mrp = specs.mrp && specs.mrp > Number(product.price) ? specs.mrp : null;
  const discountPct = mrp ? Math.round(((mrp - Number(product.price)) / mrp) * 100) : 0;

  const nutritionList = specs.nutrition || [];
  const visibleNutrition = showAllNutrition ? nutritionList : nutritionList.slice(0, 3);

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 8);

  const similarProducts = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categoryId === product.categoryId ||
          (p.category?.slug && p.category.slug === product.category?.slug))
    )
    .slice(0, 8);

  const totalCartItems = Object.values(cart).reduce((acc, q) => acc + q, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-hidden">
      <div className="bg-slate-50 dark:bg-slate-950 rounded-t-[28px] sm:rounded-3xl max-w-2xl w-full shadow-2xl max-h-full sm:max-h-[90dvh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Top Bar */}
        <div className="px-4 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: product.name, text: `Check out ${product.name} on ShortEdge!` }).catch(() => {});
              }
            }}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Hero Image Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 relative flex items-center justify-center min-h-[210px]">
            {discountPct > 0 && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-black shadow-xs">
                {discountPct}% OFF
              </span>
            )}
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="max-h-56 w-auto object-contain rounded-xl"
              />
            ) : (
              <div className="w-28 h-28 rounded-2xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center text-4xl">
                🛍️
              </div>
            )}
          </div>

          {/* Title, Price & ADD Button Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <h4 className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-snug">
                {product.name}
              </h4>
              {specs.highlights && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {specs.highlights}
                </p>
              )}
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1">
                {product.unit || '1 Unit'}
              </p>
              <div className="flex items-baseline gap-2 pt-0.5">
                <span className="text-lg font-black text-slate-900 dark:text-white">
                  ₹{product.price}
                </span>
                {mrp && (
                  <span className="text-xs text-slate-400 line-through">
                    ₹{mrp}
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-1">
              {qty === 0 ? (
                <button
                  type="button"
                  disabled={product.inStock === false}
                  onClick={() => onUpdateCart(product.id, 1)}
                  className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 font-black text-xs shadow-sm hover:border-blue-500 disabled:opacity-40 transition-all"
                >
                  {product.inStock === false ? 'SOLD OUT' : 'ADD'}
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-orange-600 text-white rounded-xl px-2 py-1.5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => onUpdateCart(product.id, -1)}
                    className="p-1 hover:bg-orange-700 rounded-lg"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-black min-w-[18px] text-center">{qty}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateCart(product.id, 1)}
                    className="p-1 hover:bg-orange-700 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Brand Pill */}
          {specs.brand && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-4 py-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Brand: <span className="font-black">{specs.brand}</span>
              </span>
            </div>
          )}

          {/* Ingredients (Food / Grocery) */}
          {specs.ingredients && specs.ingredients.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Ingredients</h5>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {specs.ingredients.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Nutritional Information (Food / Grocery) */}
          {nutritionList.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Nutritional Information</h5>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {visibleNutrition.map((row, idx) => (
                  <li key={idx}>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{row.label}:</span> {row.value}
                  </li>
                ))}
              </ul>
              {nutritionList.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllNutrition(!showAllNutrition)}
                  className="text-xs font-black text-blue-600 dark:text-blue-400 pt-1"
                >
                  {showAllNutrition ? '- Show Less' : '+ Show More'}
                </button>
              )}
            </div>
          )}

          {/* Storage Instructions (Food / Grocery) */}
          {specs.storage && specs.storage.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Storage Instructions</h5>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {specs.storage.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Key Specifications (Electronics / General) */}
          {specs.specs && specs.specs.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Key Specifications</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {specs.specs.map((row, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">{row.label}</span>
                    <span className="font-black text-slate-900 dark:text-white text-right">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {specs.description && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Description</h5>
              <p className={`text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line ${!showFullDesc ? 'line-clamp-4' : ''}`}>
                {specs.description}
              </p>
              {specs.description.length > 220 && (
                <button
                  type="button"
                  onClick={() => setShowFullDesc(!showFullDesc)}
                  className="text-xs font-black text-blue-600 dark:text-blue-400"
                >
                  {showFullDesc ? '- Show Less' : '+ Show More'}
                </button>
              )}
            </div>
          )}

          {/* Frequently Bought Together */}
          {relatedProducts.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Frequently bought together</h5>
              <div className="flex gap-3 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                {relatedProducts.map((rel) => {
                  const relQty = cart[rel.id] || 0;
                  return (
                    <div
                      key={rel.id}
                      onClick={() => onSelectProduct(rel)}
                      className="w-28 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer hover:border-orange-400 transition-all flex flex-col justify-between relative"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateCart(rel.id, 1);
                        }}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs font-black text-xs"
                        aria-label={`Add ${rel.name}`}
                      >
                        {relQty > 0 ? relQty : <Plus className="w-3.5 h-3.5" />}
                      </button>
                      <div className="w-full h-16 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden mb-1.5">
                        {rel.imageUrl ? (
                          <img src={rel.imageUrl} alt={rel.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl">🛍️</span>
                        )}
                      </div>
                      <p className="text-[11px] font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight">
                        {rel.name}
                      </p>
                      <p className="text-[11px] font-black text-slate-700 dark:text-slate-300 mt-1">
                        ₹{rel.price}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Related Products (Same Category) */}
          {similarProducts.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <h5 className="font-black text-sm text-slate-900 dark:text-white">Related Products</h5>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {similarProducts.map((sim) => {
                  const simQty = cart[sim.id] || 0;
                  return (
                    <div
                      key={sim.id}
                      onClick={() => onSelectProduct(sim)}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer hover:border-orange-400 transition-all flex flex-col justify-between relative"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateCart(sim.id, 1);
                        }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs font-black text-xs"
                        aria-label={`Add ${sim.name}`}
                      >
                        {simQty > 0 ? simQty : <Plus className="w-3.5 h-3.5" />}
                      </button>
                      <div className="w-full h-20 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden mb-2">
                        {sim.imageUrl ? (
                          <img src={sim.imageUrl} alt={sim.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl">🛍️</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight">
                        {sim.name}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{sim.unit || '1 Unit'}</p>
                      <p className="text-xs font-black text-slate-900 dark:text-white mt-1">
                        ₹{sim.price}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Cart Bar */}
        {totalCartItems > 0 && (
          <div className="px-4 py-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
              <ShoppingBag className="w-4 h-4 text-orange-600" />
              <span>{totalCartItems} {totalCartItems === 1 ? 'Item' : 'Items'} in Cart</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-colors"
            >
              Go to Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
