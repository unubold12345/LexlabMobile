import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { PLAN } from "@/lib/catalog";
import { isMaintenance, MAINTENANCE_MESSAGE } from "@/lib/api";

export type PaymentRequestInfo = {
  id: string;
  status: string;
  createdAt: string;
  amount?: number;
  provider?: string;
};

type PlanStatusResponse = {
  hasPaid?: boolean;
  price?: number;
  request?: PaymentRequestInfo | null;
};

// Last price the API reported, shared by Profile and Upgrade for this app session.
let knownPrice: number | null = null;

function validPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function rememberPrice(value: unknown) {
  if (validPrice(value)) knownPrice = value;
}

// Purchase state and current price of the 2026 plan (GET /api/payment-requests).
// The price falls back to the catalog default until the API reports one.
export function usePlanStatus(enabled = true) {
  const auth = useAuth();
  const mounted = useRef(true);
  const [price, setPrice] = useState<number>(knownPrice ?? PLAN.defaultPrice);
  const [hasPaid, setHasPaid] = useState<boolean | null>(null);
  const [request, setRequest] = useState<PaymentRequestInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    if (!auth.token) return;
    setLoading(true);
    try {
      const res = await auth.apiFetch(`/api/payment-requests?planId=${encodeURIComponent(PLAN.id)}`);
      if (!mounted.current) return;
      if (!res.ok) {
        setError((await isMaintenance(res)) ? MAINTENANCE_MESSAGE : "Эрхийн мэдээлэл ачаалж чадсангүй.");
        return;
      }
      const data = (await res.json()) as PlanStatusResponse;
      if (!mounted.current) return;
      // Older servers send no price: the catalog default stays until an invoice reports the
      // amount actually charged.
      if (validPrice(data.price)) {
        knownPrice = data.price;
        setPrice(data.price);
      }
      setHasPaid(data.hasPaid === true);
      setRequest(data.request ?? null);
      setError(null);
    } catch {
      if (mounted.current) setError("Сүлжээний алдаа. Дахин оролдоно уу.");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [auth.apiFetch, auth.token]);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  return { price, hasPaid, request, loading, error, reload: load };
}
