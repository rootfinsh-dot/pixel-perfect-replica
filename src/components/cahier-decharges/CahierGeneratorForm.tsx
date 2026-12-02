import { useState } from "react";
import { Sparkles, FileText, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CahierGeneratorForm({ onGenerated }: { onGenerated: (data: any) => void }) {
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim() || !projectDescription.trim()) {
      setError("Veuillez remplir le titre et la description du projet.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const promptText = `Génère un cahier des charges complet et professionnel pour le projet suivant :
Titre : ${projectTitle}
Description et besoins : ${projectDescription}
Assure-toi d'inclure toutes les normes techniques réglementaires (DTU, Eurocodes, RE2020, sécurité) adaptées à ce type de projet BTP.`;

      const res = await fetch("/api/cahier-decharges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: import.meta.env["VITE_SUPABASE_PROJECT_ID"] || "default-project",
          sourceText: promptText,
          title: projectTitle,
        }),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Erreur HTTP ${res.status}`);
      }

      const data = await res.json();
      onGenerated(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la génération.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Sparkles className="h-5 w-5" />
          Générateur de Cahier des Charges par IA (Normes & DTU)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Nom du projet</Label>
            <Input
              id="title"
              placeholder="ex: Construction d'un bâtiment tertiaire R+3"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description et objectifs du projet</Label>
            <Textarea
              id="description"
              placeholder="Décrivez le brief, l'emplacement, les contraintes budgétaires, les matériaux souhaités ou les usages..."
              rows={4}
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          {error && <p className="text-sm text-destructive font-medium">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Génération du cahier des charges et intégration des normes...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Générer le Cahier des Charges Complet
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
