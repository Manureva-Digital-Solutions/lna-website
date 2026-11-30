---
title: "Sécurité"
metaTitle: "Sécurité — LNA par Lemon Tree SAS"
metaDescription: "Comment LNA protège vos documents et les données extraites : hébergement en France, chiffrement en transit, isolation par organisation, accès par rôle, traçabilité des exports et sauvegardes quotidiennes chiffrées."
updated: "Dernière mise à jour : 30 novembre 2026"
slug: "security"
---

LNA est édité par Lemon Tree SAS. Cette page décrit simplement les mesures que nous appliquons aujourd'hui pour protéger les documents que vous importez et les données que LNA en extrait. Nous ne décrivons que des mesures en place. Lorsque cette page évolue, nous mettons à jour la date ci-dessus.

<h2 id="1-notre-approche">1. Notre approche</h2>

Vos documents et les données qui en sont extraites vous appartiennent. Nous les traitons uniquement pour fournir le service d'extraction et d'export. Nos mesures techniques et organisationnelles sont adaptées aux documents que traitent nos clients : devis, tableaux d'amortissement, relevés de charges.

LNA ne détient pas, à ce jour, de certification de sécurité délivrée par un tiers.

<h2 id="2-hebergement-et-infrastructure">2. Hébergement et infrastructure</h2>

- La plateforme LNA et vos données sont hébergées en France, par un hébergeur français.

<h2 id="3-chiffrement">3. Chiffrement</h2>

- **En transit :** les connexions à LNA sont chiffrées en TLS.
- **Sauvegardes :** les copies de sauvegarde sont chiffrées (voir section 9).

<h2 id="4-isolation-des-donnees">4. Isolation des données</h2>

- Les données de chaque client sont isolées au niveau de son organisation et ne sont pas accessibles aux autres clients.

<h2 id="5-controle-d-acces-et-authentification">5. Contrôle d'accès et authentification</h2>

- L'accès à la plateforme repose sur une authentification par jetons (JWT).
- Contrôle d'accès par rôle, avec les rôles Administrateur et Membre. Les administrateurs gèrent les membres de l'équipe, les permissions et la facturation.

<h2 id="6-tracabilite">6. Traçabilité</h2>

- Chaque export est consigné : qui a exporté quoi, et quand.

<h2 id="7-vos-documents-et-l-ia">7. Vos documents et l'IA</h2>

- Nous n'utilisons pas vos documents ni les données extraites pour entraîner des modèles d'IA.
- Pour l'extraction, LNA transmet le contenu des documents à **Mistral AI** (société française, 15 rue des Halles, 75001 Paris), qui agit comme notre sous-traitant ultérieur dans le cadre de son accord de traitement des données (voir section 11).
- Les catégories particulières de données personnelles au sens de l'article 9 du RGPD, y compris les données de santé, ne sont pas acceptées sur LNA et ne sont pas transmises au fournisseur de modèle d'IA. Les clients ne doivent pas importer de telles données.

<h2 id="8-conservation-et-suppression">8. Conservation et suppression</h2>

- Vous pouvez exporter ou supprimer vos documents et les données extraites à tout moment depuis les paramètres de votre compte.
- Après la suppression d'un compte, nous supprimons vos données sous 30 jours, sauf si la loi exige leur conservation.

<h2 id="9-sauvegardes-et-continuite">9. Sauvegardes et continuité</h2>

- Les données de la plateforme sont sauvegardées quotidiennement.
- Les sauvegardes sont chiffrées et stockées en France.

<h2 id="10-personnel-et-acces-aux-donnees">10. Personnel et accès aux données</h2>

- L'équipe LNA travaille depuis Paris (France) et Pondichéry (Inde).
- Des accès aux données clients ont lieu depuis **l'Inde** pour le support et le développement. L'entité indienne qui accède aux données est **Manureva Digital Solutions India Pvt Ltd**, qui agit en qualité de sous-traitant ultérieur pour le support et le développement de LNA pour le compte de Lemon Tree SAS. Elle n'héberge ni la plateforme ni les données. Des clauses contractuelles types (décision (UE) 2021/914 de la Commission européenne) sont en cours de mise en place avec Manureva Digital Solutions India Pvt Ltd, assorties de contrôles d'accès.

<h2 id="11-sous-traitants-ulterieurs">11. Sous-traitants ultérieurs</h2>

Nous faisons appel à des prestataires (sous-traitants ultérieurs) pour faire fonctionner LNA, dans le cadre de contrats écrits qui leur imposent des obligations de protection des données équivalentes à celles de notre [Accord de traitement des données](/fr/dpa). Nous informons nos clients à l'avance de tout changement envisagé, et ils peuvent s'y opposer. La liste à jour est disponible sur demande à [privacy@lnaflow.com](mailto:privacy@lnaflow.com).

<h2 id="12-signaler-un-probleme-de-securite">12. Signaler un problème de sécurité</h2>

Si vous pensez avoir identifié une vulnérabilité ou un incident de sécurité concernant LNA, écrivez à [privacy@lnaflow.com](mailto:privacy@lnaflow.com). Merci de donner assez de détails pour reproduire le problème, sans accéder aux données d'autres utilisateurs ni les modifier.

En cas de violation de données personnelles touchant des données que nous traitons pour votre compte, nous vous informons dans les conditions prévues par notre [Accord de traitement des données](/fr/dpa).

<h2 id="13-contact">13. Contact</h2>

- Sécurité et protection des données : [privacy@lnaflow.com](mailto:privacy@lnaflow.com)
- Demandes générales et support produit : [support@lnaflow.com](mailto:support@lnaflow.com)

Lemon Tree SAS, société par actions simplifiée au capital de 2 500 €. Siège social : 21 rue du Docteur Fournier, 37000 Tours, France. RCS Tours, SIREN 904 401 882.
