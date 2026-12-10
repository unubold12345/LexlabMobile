import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { getEdition, type ExamEdition } from "@/lib/catalog";

type ExamValue = {
  // The exam chosen on the picker in this app session; null until the user picks one.
  edition: ExamEdition | null;
  choose: (editionId: string) => void;
};

const ExamContext = createContext<ExamValue | null>(null);

// Like the web's /exams page, every session starts at the exam picker. The choice is not
// stored: a new app start, or another account, picks again.
export function ExamProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const [editionId, setEditionId] = useState<string | null>(null);

  // Signing out or into another account starts at the picker again.
  useEffect(() => {
    setEditionId(null);
  }, [auth.token]);

  const choose = useCallback((id: string) => {
    if (getEdition(id)) setEditionId(id);
  }, []);

  const value = useMemo<ExamValue>(() => ({ edition: getEdition(editionId) ?? null, choose }), [editionId, choose]);
  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
}

export function useExam(): ExamValue {
  const ctx = useContext(ExamContext);
  if (!ctx) throw new Error("useExam must be used inside ExamProvider");
  return ctx;
}
