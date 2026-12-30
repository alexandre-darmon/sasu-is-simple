# SASU IS Simple — Simulateur de rémunération dirigeant

**La rémunération d'un président de SASU à l'IS, c'est compliqué. Cet outil, le rend simple.**

➡️ **[Accéder au simulateur →](https://www.sasu-is-simple.fr)**

-----

## Pourquoi ce projet ?

En passant en SASU à l'IS, je me suis retrouvé face à une question simple en apparence : **combien me verser en salaire, et combien en dividendes ?**

La réponse implique des dizaines de variables interdépendantes — charges patronales, charges salariales, impôt sur les sociétés, flat tax, impôt sur le revenu, protection sociale. Mon expert-comptable pouvait me donner une réponse. Pas dix. Or ce dont j'avais besoin, c'était d'**explorer** : tester 70/30, puis 50/50, puis 80/20, et voir en temps réel l'impact sur ma rémunération nette.

Les outils existants m'obligeaient à ressaisir toutes mes données à chaque simulation. Certains ne détaillaient pas les calculs. D'autres supposaient une formation comptable que je n'avais pas.

J'ai construit SASU IS Simple pour résoudre mon propre problème — et celui de tous les freelances qui se posent la même question chaque année.

-----

## Ce que le simulateur calcule

**Inputs**

- Chiffre d'affaires annuel HT (ou TJM × nombre de jours facturés)
- Charges annuelles de la société
- Répartition souhaitée salaire / dividendes (slider interactif)

**Outputs — détail complet**

|Poste                        |Détail                                      |
|-----------------------------|--------------------------------------------|
|Résultat avant impôts        |CA HT − charges                             |
|Base salaire brut            |Part salaire × résultat                     |
|Charges patronales (42%)     |Sur le salaire brut                         |
|Charges salariales (22%)     |Sur le salaire brut                         |
|Salaire net après IR         |Après impôt sur le revenu                   |
|Base dividendes              |Résultat − salaire brut − charges patronales|
|Impôt sur les sociétés       |15% ou 25% selon le bénéfice                |
|Dividendes bruts             |Bénéfice net IS                             |
|Flat tax (31,4%)             |Prélèvement forfaitaire unique              |
|**Rémunération nette totale**|**Salaire net + dividendes nets**           |

Le simulateur affiche également les **avantages et inconvénients** de chaque scénario (protection sociale, optimisation fiscale, complexité administrative).

-----

## Deux décisions produit clés

### La réglette salaire / dividendes

La plupart des simulateurs demandent de saisir un pourcentage, de valider, et de relancer le calcul. Ce n'est pas de l'exploration, c'est de la ressaisie.

La réglette résout ça : un seul geste fait recalculer l'intégralité des résultats en temps réel. En 30 secondes, on peut comparer une dizaine de scénarios et trouver le point d'équilibre qui correspond à sa situation. C'est le composant central de l'expérience — sans lui, l'outil ne serait qu'un calculateur de plus.

### Le lien de partage

Ce calcul, on ne le fait pas seul. On le montre à son expert-comptable pour valider. On l'envoie à son conjoint pour décider ensemble. On le partage dans un groupe Slack de freelances pour avoir un deuxième avis.

Le bouton "Partager" génère un lien qui encode l'intégralité de la simulation — chiffre d'affaires, charges, répartition. Le destinataire arrive directement sur les résultats, sans ressaisie. Un détail d'implémentation, une vraie différence d'usage.

L'implémentation est volontairement stateless : les paramètres sont encodés directement dans l'URL, sans backend ni base de données. Le lien n'expire jamais, et aucune donnée financière n'est stockée sur un serveur.

-----

## Stack technique

- **Frontend** : React + Tailwind CSS
- **Builder** : [Lovable](https://lovable.dev)
- **Déploiement** : Vercel
- **Domaine** : [sasu-is-simple.fr](https://www.sasu-is-simple.fr)

-----

## Parti pris produit

La rémunération en SASU IS est un sujet dense et anxiogène pour la plupart des indépendants. Le choix d'un design volontairement accessible — ton direct, interface épurée, résultats immédiats — est une décision produit : réduire la friction pour que quelqu'un sans formation comptable puisse comprendre et agir.

Ce projet illustre mon workflow de développement : de l'idée au déploiement en moins d'un week-end, en partant d'un vrai problème personnel.

-----

## Limitations connues

- Les taux utilisés sont ceux en vigueur en 2026 (France)
- Le simulateur ne prend pas en compte les cas particuliers : ACRE, régime des impatriés, gérance minoritaire
- Les résultats sont arrondis à l'euro près

> ⚠️ **Ces calculs sont indicatifs et ne remplacent pas les conseils d'un expert-comptable agréé.**

-----

## Auteur

Construit par [Alexandre Darmon](https://www.alexdarmon.net) — AI Product Manager.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Alexandre%20Darmon-blue?logo=linkedin)](https://www.linkedin.com/in/alexdarmon/)
