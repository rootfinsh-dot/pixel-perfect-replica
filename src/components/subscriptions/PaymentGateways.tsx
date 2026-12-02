import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, ShieldCheck, ExternalLink } from "lucide-react";

interface PaymentGatewaysProps {
  selectedPlan: string;
  planPrice: number;
  onSuccess?: () => void;
}

export function PaymentGateways({ selectedPlan, planPrice }: PaymentGatewaysProps) {
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckout = async (provider: "paypal" | "redotpay") => {
    setLoadingProvider(provider);
    setErrorMessage(null);

    try {
      const token = localStorage.getItem("sb-access-token") || "";
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          plan: selectedPlan,
          paymentProvider: provider,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'initialisation du paiement.");
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("URL de redirection introuvable.");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <Card className="border-primary/20 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Passerelles de Paiement Sécurisées
        </CardTitle>
        <CardDescription>
          Choisissez votre mode de paiement pour valider l'abonnement <strong>{selectedPlan.toUpperCase()}</strong> ({planPrice.toFixed(2)} $).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {errorMessage && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-md">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {/* Option PayPal */}
          <div className="border rounded-xl p-5 flex flex-col justify-between hover:border-primary/50 transition bg-card">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-lg flex items-center gap-2">
                  🅿️ PayPal
                </span>
                <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">Populaire</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Payez rapidement et en toute sécurité via votre compte PayPal ou par carte bancaire.
              </p>
            </div>
            <Button
              className="w-full bg-[#0070ba] hover:bg-[#005ea6] text-white"
              onClick={() => handleCheckout("paypal")}
              disabled={loadingProvider !== null}
            >
              {loadingProvider === "paypal" ? (
                "Redirection vers PayPal..."
              >
              </> : (
                <>
                  Payer avec PayPal
                  <ExternalLink className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>

          {/* Option RedotPay */}
          <div className="border rounded-xl p-5 flex flex-col justify-between hover:border-primary/50 transition bg-card">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-lg flex items-center gap-2">
                  💳 RedotPay
                </span>
                <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">Crypto & Carte</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Paiement international instantané via la passerelle sécurisée RedotPay.
              </p>
            </div>
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => handleCheckout("redotpay")}
              disabled={loadingProvider !== null}
            >
              {loadingProvider === "redotpay" ? (
                "Connexion RedotPay..."
              ) : (
                <>
                  Payer avec RedotPay
                  <ExternalLink className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2">
          <ShieldCheck className="h-4 w-4 text-green-500" />
          <span>Transactions chiffrées SSL 256-bit - Aucune donnée bancaire n'est stockée sur nos serveurs.</span>
        </div>
      </CardContent>
    </Card>
  );
}
