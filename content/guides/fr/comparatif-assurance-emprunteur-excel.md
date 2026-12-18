---
title: "Comment faire un comparatif d’assurance emprunteur dans Excel ?"
metaTitle: "Comparatif assurance emprunteur Excel : modèle | LNA"
metaDescription: "Comparez des devis d’assurance emprunteur dans Excel : coût total, TAEA, franchises et garanties. Méthode, exemple chiffré et modèle gratuit à télécharger."
author: "Gilbert Germain"
date: "2026-12-17"
dateLabel: "17 décembre 2026"
slug: "comparatif-assurance-emprunteur-excel"
locale: "fr"
draft: false
---

Un client vous envoie deux devis d’assurance de prêt. Le premier affiche 34 € par mois, le second 30 €. « Est-ce que je peux économiser 4 € par mois sans perdre en couverture ? »

Pour lui répondre, placez les deux devis côte à côte dans Excel : quotité assurée et durée du prêt, puis coût total, puis conditions de prise en charge. Dans l’exemple ci-dessous, la différence à discuter avec le client tient à une ligne : la franchise en cas d’arrêt de travail.

<h2 id="un-exemple-de-tableau-comparatif-a-reprendre-dans-excel">Un exemple de tableau comparatif à reprendre dans Excel</h2>

Prenons un prêt de 200 000 € sur 240 mois, avec un seul emprunteur. Les deux devis fictifs prévoient des cotisations constantes, sans frais supplémentaires. La dernière colonne indique le point à vérifier avant le rendez-vous. Le [modèle Excel à télécharger](#telecharger-le-modele-excel) reprend ce tableau et ajoute un troisième devis.

<table>
<thead>
<tr>
<th>Critère</th>
<th align="right">Devis A</th>
<th align="right">Devis B</th>
<th>À vérifier</th>
</tr>
</thead>
<tbody>
<tr>
<td>Capital emprunté</td>
<td align="right">200 000 €</td>
<td align="right">200 000 €</td>
<td>Même prêt et même date de départ ?</td>
</tr>
<tr>
<td>Durée de couverture</td>
<td align="right">240 mois</td>
<td align="right">240 mois</td>
<td>Les garanties courent-elles jusqu’à la même date ?</td>
</tr>
<tr>
<td>Quotité assurée</td>
<td align="right">100 %</td>
<td align="right">100 %</td>
<td>Même part du prêt couverte pour cet assuré ?</td>
</tr>
<tr>
<td>Cotisation mensuelle fixe</td>
<td align="right">34 €</td>
<td align="right">30 €</td>
<td>Montant pour un assuré ou pour le dossier entier ?</td>
</tr>
<tr>
<td>Coût total sur 240 mois</td>
<td align="right">8 160 €</td>
<td align="right">7 200 €</td>
<td>Le total correspond-il à l’échéancier ?</td>
</tr>
<tr>
<td>TAEA (taux annuel effectif de l’assurance)</td>
<td align="right">Selon le devis</td>
<td align="right">Selon le devis</td>
<td>Le TAEA est-il indiqué, et pour quelles garanties ?</td>
</tr>
<tr>
<td>Garantie décès</td>
<td align="right">Couvert</td>
<td align="right">Couvert</td>
<td>Jusqu’à quel âge la garantie décès s’applique-t-elle ?</td>
</tr>
<tr>
<td>Garantie PTIA</td>
<td align="right">Couvert</td>
<td align="right">À vérifier</td>
<td>Jusqu’à quel âge, et à quelles conditions ?</td>
</tr>
<tr>
<td>Garantie IPT</td>
<td align="right">À vérifier</td>
<td align="right">À vérifier</td>
<td>IPT appréciée selon la profession exercée ?</td>
</tr>
<tr>
<td>Garantie IPP</td>
<td align="right">À vérifier</td>
<td align="right">À vérifier</td>
<td>L’IPP est-elle proposée, en complément de l’IPT ?</td>
</tr>
<tr>
<td>Franchise en cas d’incapacité temporaire de travail (ITT)</td>
<td align="right">90 jours</td>
<td align="right">180 jours</td>
<td>À partir de quand une indemnisation peut-elle intervenir ?</td>
</tr>
<tr>
<td>Définition de l’ITT</td>
<td align="right">Profession exercée</td>
<td align="right">À confirmer</td>
<td>Quelle activité le contrat prend-il en compte ?</td>
</tr>
<tr>
<td>Exclusions particulières</td>
<td align="right">À vérifier</td>
<td align="right">À vérifier</td>
<td>Quelle clause de la notice s’applique au dossier ?</td>
</tr>
</tbody>
</table>

**Le devis B coûte 960 € de moins sur la durée du prêt.** Sa franchise ITT est toutefois de 180 jours au lieu de 90. Si l’arrêt de travail dure 120 jours, il dépasse la franchise du devis A, mais pas celle du devis B. Une prise en charge au titre du devis A reste soumise aux autres conditions du contrat.

Il reste à retrouver la définition de l’ITT dans la notice du devis B, et à vérifier la PTIA, l’IPT et l’IPP des deux devis, avant de conclure sur la couverture.

<h3 id="le-taea-un-taux-a-relever-plutot-qu-a-recalculer">Le TAEA, un taux à relever plutôt qu’à recalculer</h3>

Le TAEA exprime le coût de l’assurance en taux annuel : c’est l’écart entre le taux annuel effectif global (TAEG) du crédit avec l’assurance et le même TAEG sans elle. Il ne se lit donc pas directement sur la cotisation mensuelle, car il dépend aussi du prêt.

Relevez-le sur la fiche standardisée d’information (FSI) ou sur le devis, avec les garanties dont il tient compte. Les devis fictifs de l’exemple ne le donnent pas : la ligne indique donc « Selon le devis ». Ne le reconstituez pas à partir de la seule cotisation.

<h2 id="1-fixer-les-criteres-de-comparaison-avant-de-saisir-les-montants">1. Fixer les critères de comparaison avant de saisir les montants</h2>

Réunissez les devis datés, les échéanciers de cotisations, les notices, la FSI et la fiche personnalisée, qui précise les exigences de la banque pour le dossier. Si un assureur a envoyé plusieurs versions, notez la date et la référence de celle que vous retenez.

Pour un couple, prévoyez une ligne de quotité par coemprunteur : 50 % sur chaque tête et 100 % sur chaque tête ne protègent pas le ménage de la même façon. Ne comparez pas non plus la cotisation d’une seule personne avec le total du couple.

<h2 id="2-calculer-le-cout-sur-la-meme-periode">2. Calculer le coût sur la même période</h2>

En haut de la feuille « Comparatif » du modèle, trois paramètres : le capital emprunté en `B5`, la durée du prêt en mois en `B6` et le nombre de mois avant une revente envisagée en `B7`. L’en-tête du tableau est en ligne 9 : « Critère » en `A9`, les devis A, B et C en `B9` à `D9`, « Source » en `E9` et « Question à poser » en `F9`.

Pour reproduire l’exemple, `B6` contient `240`. Les cotisations figurent en ligne 14 : `34` en `B14` et `30` en `C14`. Saisissez les montants sans le symbole €.

- Le coût total est calculé en ligne 15. `B15` contient `=IF(B14="";"";B14*$B$6)`, soit 8 160 €, et `C15` la même formule pour le devis B, soit 7 200 €.
- L’écart par rapport au devis le moins cher figure en ligne 16. `B16` contient `=IF(B15="";"";B15-MIN($B$15:$D$15))`, soit 960 € pour le devis A et 0 € pour le devis B.
- Le coût cumulé jusqu’à la revente figure en ligne 17. Avec `120` en `B7`, `B17` contient `=IF(OR(B14="";$B$7="");"";B14*MIN($B$7;$B$6))`, soit 4 080 €, contre 3 600 € en `C17`.

La colonne D, prévue pour un troisième devis, reste vide dans l’exemple et n’entre pas dans le calcul de l’écart. Les conditions `IF` laissent vide la colonne d’un devis non saisi.

Cette méthode convient aux cotisations constantes de l’exemple. **Si les cotisations varient, ne multipliez pas le premier prélèvement par la durée du prêt.** Additionnez l’échéancier sur la période retenue, saisissez le total en ligne 15 à la place de la formule et rapprochez-le du coût indiqué dans le devis. La ligne 17 suppose elle aussi une cotisation constante.

<h2 id="3-noter-les-ecarts-de-garanties-et-leur-source">3. Noter les écarts de garanties et leur source</h2>

La colonne « Source » indique où vérifier chaque critère, et « Question à poser » prépare l’échange avec l’assureur. Une mention comme « Notice B, rubrique Incapacité, page à confirmer » vaut mieux qu’une cellule vide interprétée comme une absence de restriction.

Pour l’ITT, cherchez si la définition vise la profession de l’assuré ou toute activité professionnelle, puis relevez la franchise, les exclusions et les limites d’âge. Pour le décès et la PTIA, vérifiez l’âge limite de chaque garantie. Pour l’IPT et l’IPP, relevez le taux d’invalidité retenu et le mode d’appréciation de l’inaptitude. Si le document ne permet pas de trancher, inscrivez « À confirmer » ou « À vérifier » et adressez la question à l’assureur. Ne remplacez jamais une information manquante par zéro.

<h2 id="4-verifier-l-equivalence-des-garanties-avec-les-criteres-de-la-banque">4. Vérifier l’équivalence des garanties avec les critères de la banque</h2>

Choisir un contrat autre que celui du prêteur s’appelle délégation d’assurance (ou déliaison) avant l’émission de l’offre de prêt, et substitution après. Dans les deux cas, le contrat choisi doit présenter un niveau de garantie équivalent à celui exigé par la banque.

Pour l’apprécier, le Comité consultatif du secteur financier (CCSF) a établi une liste limitative de critères. Le prêteur en choisit au maximum 11 pour les garanties décès, PTIA, invalidité et incapacité, et au plus 4 pour la perte d’emploi. La FSI les indique, et la fiche personnalisée précise ceux du dossier.

Depuis la loi Lemoine, un emprunteur peut changer d’assurance emprunteur à tout moment après la signature de son crédit immobilier. Cette même loi interdit à l’assureur de demander un questionnaire ou un examen de santé lorsque la part assurée par personne est de 200 000 € ou moins et que le prêt est remboursé avant le 60e anniversaire de l’emprunteur.

Dans le modèle, la ligne 27 sert à noter cette vérification, critère par critère.

<h2 id="telecharger-le-modele-excel">Télécharger le modèle Excel</h2>

Le modèle reprend l’exemple de ce guide, avec trois colonnes de devis, le TAEA, les garanties, les sources et les questions à poser. Coûts totaux, écarts et coût jusqu’à la revente se calculent automatiquement. Il est gratuit, sans inscription.

[Télécharger le modèle Excel (.xlsx)](/modele-comparatif-assurance-emprunteur.xlsx)

Le fichier est un outil de travail et ne constitue pas un conseil. L’équivalence des garanties s’apprécie au regard des critères retenus par la banque.

<h2 id="5-remplir-votre-propre-modele-excel-a-partir-des-pdf-avec-lna">5. Remplir votre propre modèle Excel à partir des PDF avec LNA</h2>

Si votre cabinet a déjà son tableau comparatif, conservez ses intitulés et leur ordre. Pour un premier essai, utilisez des devis anonymisés, sans données médicales ni identifiants personnels.

1. Déposez les devis PDF et sélectionnez votre modèle Excel dans LNA.
2. Associez les champs proposés aux cellules du modèle. Vérifiez en particulier la quotité, le taux et le coût total : deux pourcentages ne sont pas forcément interchangeables.
3. Contrôlez les valeurs avec les PDF d’origine. Complétez les points qui nécessitent une lecture de la notice, puis exportez le classeur.

Le tableau facilite la discussion avec le client. Il ne suffit pas, à lui seul, à établir l’équivalence des garanties exigées par le prêteur.

[Découvrir comment LNA remplit votre fichier Excel](/fr/features) · [Consulter les tarifs](/fr/pricing)

[Créer mon compte gratuit — 25 documents, sans carte bancaire](https://app.lnaflow.com/register)

<h2 id="pour-verifier-les-garanties">Pour vérifier les garanties</h2>

- [Service Public — Comment obtenir un contrat d’assurance emprunteur pour un crédit immobilier ?](https://www.service-public.gouv.fr/particuliers/vosdroits/F1671)
- [Service Public — Assurer un prêt immobilier : que sont la garantie décès, invalidité, incapacité ?](https://www.service-public.gouv.fr/particuliers/vosdroits/F21128)
- [Assurance Banque Épargne Info Service — Que faut-il savoir sur l’assurance emprunteur ?](https://www.abe-infoservice.fr/fr/assurance/assurance-emprunteur/que-faut-il-savoir-sur-lassurance-emprunteur)
- [Assurance Banque Épargne Info Service — Puis-je choisir librement mon assurance emprunteur ?](https://www.abe-infoservice.fr/fr/assurance/assurance-emprunteur/puis-je-choisir-librement-mon-assurance-emprunteur)
- [economie.gouv.fr — Achat immobilier : pouvez-vous changer d’assurance emprunteur ?](https://www.economie.gouv.fr/particuliers/emprunter-et-sassurer/achat-immobilier-pouvez-vous-changer-dassurance-emprunteur)
- [Légifrance — Décret n° 2014-1190 du 15 octobre 2014 relatif au calcul du taux annuel effectif de l’assurance](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000029597023)
