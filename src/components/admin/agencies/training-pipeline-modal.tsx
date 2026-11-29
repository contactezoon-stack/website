"use client";

import React, { useState, useTransition } from "react";
import {
  X,
  Plus,
  Trash2,
  GripVertical,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  Save,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import {
  AdminAgencyItem,
  COUNTRY_TRAINING_PRESETS,
} from "@/types/agency-admin";
import { updateAgencyTrainingPipelineAction } from "@/lib/actions/agencies-admin";
import { useTranslation } from "@/i18n/context";

interface TrainingPipelineModalProps {
  agency: AdminAgencyItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedStages: AdminAgencyItem["trainingStages"]) => void;
}

export function TrainingPipelineModal({
  agency,
  isOpen,
  onClose,
  onSuccess,
}: TrainingPipelineModalProps) {
  const { locale, direction } = useTranslation();
  const isAr = locale === "ar";

  const [stages, setStages] = useState(
    agency.trainingStages.length > 0
      ? agency.trainingStages.map((s, idx) => ({ ...s, orderIndex: idx + 1 }))
      : (COUNTRY_TRAINING_PRESETS[agency.countryCode] || COUNTRY_TRAINING_PRESETS["PH"]).map(
          (preset, idx) => ({
            id: `temp-${idx}`,
            agencyId: agency.id,
            countryCode: agency.countryCode,
            nameAr: preset.nameAr,
            nameEn: preset.nameEn,
            orderIndex: idx + 1,
            isActive: true,
          })
        )
  );

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddStage = () => {
    const newIndex = stages.length + 1;
    setStages([
      ...stages,
      {
        id: `temp-${Date.now()}`,
        agencyId: agency.id,
        countryCode: agency.countryCode,
        nameAr: isAr ? `مرحلة تدريبية ${newIndex}` : `Training Stage ${newIndex}`,
        nameEn: `Training Stage ${newIndex}`,
        orderIndex: newIndex,
        isActive: true,
      },
    ]);
  };

  const handleRemoveStage = (index: number) => {
    if (stages.length <= 1) {
      setErrorMsg(isAr ? "يجب أن يحتوي مسار التدريب على مرحلة واحدة على الأقل" : "The training pipeline must contain at least one stage");
      return;
    }
    const updated = stages.filter((_, i) => i !== index);
    setStages(updated.map((s, i) => ({ ...s, orderIndex: i + 1 })));
    setErrorMsg(null);
  };

  const handleUpdateField = (
    index: number,
    field: "nameAr" | "nameEn" | "isActive",
    value: string | boolean
  ) => {
    const updated = [...stages];
    updated[index] = { ...updated[index], [field]: value };
    setStages(updated);
  };

  const handleApplyPreset = () => {
    const preset =
      COUNTRY_TRAINING_PRESETS[agency.countryCode] ||
      COUNTRY_TRAINING_PRESETS["PH"];
    const newStages = preset.map((p, idx) => ({
      id: `temp-${Date.now()}-${idx}`,
      agencyId: agency.id,
      countryCode: agency.countryCode,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      orderIndex: idx + 1,
      isActive: true,
    }));
    setStages(newStages);
    setSuccessMsg(isAr ? "تم تطبيق النموذج القياسي المعتمد بنجاح!" : "Standard country preset applied successfully!");
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleSave = () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validation
    for (let i = 0; i < stages.length; i++) {
      if (!stages[i].nameAr.trim()) {
        setErrorMsg(isAr ? `يرجى كتابة اسم المرحلة رقم (${i + 1}) بالعربية` : `Please enter name for stage (${i + 1})`);
        return;
      }
    }

    startTransition(async () => {
      const res = await updateAgencyTrainingPipelineAction(
        agency.id,
        agency.countryCode,
        stages
      );

      if (res.success) {
        setSuccessMsg(isAr ? "تم حفظ مسار وحالات التدريب بنجاح!" : "Training pipeline saved successfully!");
        onSuccess(stages as AdminAgencyItem["trainingStages"]);
        setTimeout(() => {
          onClose();
        }, 800);
      } else {
        setErrorMsg(res.error || (isAr ? "حدث خطأ أثناء حفظ مسار التدريب" : "Failed to save training pipeline"));
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60" dir={direction}>
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {isAr ? "مسار التدريب والتأهيل المعتمد" : "Accredited Training Pipeline"}
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
                  {agency.country} ({agency.countryCode})
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? agency.nameAr : (agency.nameEn || agency.nameAr)} - {agency.country}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-xl p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>{isAr ? "ملاحظة تنظيمية هامة (العمود O في مسار العمليات):" : "Important Note (Column O in Operations):"}</strong>
              <p className="mt-0.5 text-amber-800/90 dark:text-amber-300/80">
                {isAr
                  ? "المراحل المحددة هنا ستظهر تلقائياً في القائمة المنسدلة للعمود O في شاشة العمليات لجميع العاملات التابعات لهذا المكتب."
                  : "The stages defined here will automatically appear in Column O dropdown in operations for all workers affiliated with this agency."}
              </p>
            </div>
          </div>

          {/* Quick preset button */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isAr ? `المراحل التدريبية (${stages.length} مراحل)` : `Training Stages (${stages.length} stages)`}
            </span>
            <button
              type="button"
              onClick={handleApplyPreset}
              className="text-xs flex items-center gap-1.5 text-teal-600 dark:text-teal-400 hover:text-teal-700 font-medium px-2.5 py-1 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? `تطبيق النموذج القياسي لدولة ${agency.country}` : `Apply standard preset for ${agency.country}`}
            </button>
          </div>

          {/* Stages List */}
          <div className="space-y-3">
            {stages.map((stage, idx) => (
              <div
                key={stage.id || idx}
                className="group relative p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-teal-500/40 dark:hover:border-teal-500/40 transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isAr ? `المرحلة رقم ${idx + 1}` : `Stage #${idx + 1}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={stage.isActive}
                        onChange={(e) =>
                          handleUpdateField(idx, "isActive", e.target.checked)
                        }
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5"
                      />
                      {isAr ? "نشطة" : "Active"}
                    </label>

                    <button
                      type="button"
                      onClick={() => handleRemoveStage(idx)}
                      disabled={stages.length <= 1}
                      className="p-1 text-slate-400 hover:text-rose-500 rounded disabled:opacity-30 disabled:hover:text-slate-400 transition-colors cursor-pointer"
                      title={isAr ? "حذف المرحلة" : "Delete stage"}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {isAr ? "اسم المرحلة بالعربي" : "Stage Name (Arabic)"} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={stage.nameAr}
                      onChange={(e) =>
                        handleUpdateField(idx, "nameAr", e.target.value)
                      }
                      placeholder={isAr ? "مثال: دورة التدبير المنزلي والطبخ" : "e.g. Housekeeping & Cooking Certification"}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {isAr ? "اسم المرحلة بالإنجليزي (English)" : "Stage Name (English)"}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={stage.nameEn}
                      onChange={(e) =>
                        handleUpdateField(idx, "nameEn", e.target.value)
                      }
                      placeholder="e.g. Housekeeping & Cooking Certification"
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddStage}
            className="w-full py-2.5 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-500 dark:hover:border-teal-500 text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:bg-teal-50/50 dark:hover:bg-teal-950/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {isAr ? "إضافة مرحلة تدريبية جديدة لهذا المكتب" : "Add New Training Stage For This Agency"}
          </button>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            {isAr ? "إلغاء" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-[#0a2c3d] hover:opacity-95 rounded-xl flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all cursor-pointer"
          >
            {isPending ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isAr ? "حفظ مسار التدريب المعتمد" : "Save Training Pipeline"}
          </button>
        </div>
      </div>
    </div>
  );
}
