import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Calculator, Shield, Users } from "lucide-react";

const AboutPage = () => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">À propos du simulateur</h2>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          Notre simulateur vous aide à optimiser votre rémunération en tant que dirigeant de SASU à l'IS, 
          en calculant automatiquement les différents scénarios possibles selon la législation française.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Calculator className="h-6 w-6 text-primary" />
              <CardTitle>Calculs précis</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Nos calculs intègrent les derniers taux fiscaux et sociaux français, 
              incluant l'impôt sur les sociétés, les charges patronales et salariales, 
              ainsi que la flat tax sur les dividendes.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-success" />
              <CardTitle>Sécurisé et privé</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Aucune donnée personnelle n'est collectée ou stockée. 
              Tous les calculs sont effectués localement dans votre navigateur 
              pour garantir la confidentialité de vos informations.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Building2 className="h-6 w-6 text-accent" />
              <CardTitle>Spécialisé SASU</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Conçu spécifiquement pour les dirigeants de SASU soumises à l'impôt sur les sociétés, 
              avec la possibilité d'ajouter d'autres statuts juridiques dans les futures versions.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Users className="h-6 w-6 text-warning" />
              <CardTitle>Recommandations expertes</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Chaque scénario est analysé avec ses avantages et inconvénients, 
              vous aidant à prendre une décision éclairée en fonction de votre situation personnelle.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-primary">Méthodologie de calcul</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Hypothèses fiscales 2024 :</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Impôt sur les sociétés :</span>
                  <Badge variant="outline">15% / 25%</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Charges patronales :</span>
                  <Badge variant="outline">~42%</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Charges salariales :</span>
                  <Badge variant="outline">~22%</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Flat tax dividendes :</span>
                  <Badge variant="outline">30%</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Abattement forfaitaire :</span>
                  <Badge variant="outline">10% (max 14 172€)</Badge>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h4 className="font-semibold mb-2">Barème progressif de l'impôt sur le revenu 2024 :</h4>
            <div className="text-sm space-y-1 mb-4">
              <div className="grid grid-cols-2 gap-4">
                <span className="font-medium">Tranche de revenu imposable</span>
                <span className="font-medium">Taux d'imposition</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                <span>Jusqu'à 11 294 €</span>
                <span>0 %</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                <span>De 11 295 € à 28 797 €</span>
                <span>11 %</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                <span>De 28 798 € à 82 341 €</span>
                <span>30 %</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                <span>De 82 342 € à 177 106 €</span>
                <span>41 %</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                <span>Au-delà de 177 106 €</span>
                <span>45 %</span>
              </div>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h4 className="font-semibold mb-2">Limites et avertissements :</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Les taux sont approximatifs et peuvent varier selon votre situation</li>
              <li>• Ne tient pas compte des spécificités sectorielles</li>
              <li>• Les calculs sont simplifiés à des fins d'estimation</li>
              <li>• Consultez un expert-comptable pour une analyse personnalisée</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AboutPage;