'use strict';
/**
 * Droits d'accès : catalogue des permissions et rôles.
 * Les rôles sont définis par l'administrateur (écran Utilisateurs → Rôles) ; le rôle
 * « Administrateur » possède toujours toutes les permissions et ne peut être ni modifié ni supprimé.
 */

const PERMISSIONS = [
  { cle: 'banque.voir', groupe: 'Banque', libelle: 'Consulter les opérations bancaires et ordres de virement' },
  { cle: 'banque.saisir', groupe: 'Banque', libelle: 'Saisir entrées, virements fournisseurs et transferts' },
  { cle: 'banque.annuler', groupe: 'Banque', libelle: 'Annuler une opération bancaire' },
  { cle: 'fournisseurs.gerer', groupe: 'Banque', libelle: 'Créer et modifier les fournisseurs' },
  { cle: 'comptes.gerer', groupe: 'Banque', libelle: 'Créer et modifier les comptes bancaires' },
  { cle: 'caisse.voir', groupe: 'Caisse', libelle: 'Consulter les bons et le livre de caisse' },
  { cle: 'caisse.saisir', groupe: 'Caisse', libelle: "Établir des bons d'entrée et de sortie" },
  { cle: 'caisse.annuler', groupe: 'Caisse', libelle: 'Annuler un bon de caisse' },
  { cle: 'caisse.cloturer', groupe: 'Caisse', libelle: 'Clôturer une journée de caisse' },
  { cle: 'pv.voir', groupe: 'Caisse', libelle: 'Consulter les PV de contrôle de caisse' },
  { cle: 'pv.saisir', groupe: 'Caisse', libelle: 'Établir un PV de contrôle de caisse' },
  { cle: 'etats.voir', groupe: 'Pilotage', libelle: 'Afficher, imprimer et exporter les états de sortie' },
  { cle: 'previsions.voir', groupe: 'Pilotage', libelle: 'Consulter les prévisions de trésorerie' },
  { cle: 'previsions.modifier', groupe: 'Pilotage', libelle: 'Modifier les prévisions de trésorerie' },
  { cle: 'stock.voir', groupe: 'Stock', libelle: 'Consulter les bons de commande, le stock, les livraisons et la traçabilité' },
  { cle: 'stock.bons', groupe: 'Stock', libelle: 'Enregistrer, modifier et clôturer les bons de commande' },
  { cle: 'stock.entrees', groupe: 'Stock', libelle: 'Enregistrer les entrées en stock (achats, réceptions fournisseurs)' },
  { cle: 'stock.livrer', groupe: 'Stock', libelle: 'Livrer les unités (bons de livraison) et enregistrer leur signature' },
  { cle: 'stock.sorties', groupe: 'Stock', libelle: 'Faire des sorties hors bon de commande (prêts, dons, consommation…) et enregistrer les retours de prêt' },
  { cle: 'stock.corriger', groupe: 'Stock', libelle: "Annuler une livraison ou une entrée, ajustements d'inventaire" },
  { cle: 'stock.etats', groupe: 'Stock', libelle: 'Rapports de stock, consolidations et fiches de stock' },
  { cle: 'stock.referentiel', groupe: 'Stock', libelle: 'Gérer les régions, unités, articles et types de bons' },
  { cle: 'budget.voir', groupe: 'Budget', libelle: 'Voir la budgétisation des bons de commande (valeur monétaire aux prix du marché)' },
  { cle: 'budget.saisir', groupe: 'Budget', libelle: 'Budgétiser les bons de commande : saisir et modifier les prix du marché de chaque article' },
  { cle: 'donnees.modifier', groupe: 'Corrections', libelle: "Modifier des saisies déjà enregistrées (opérations, bons, livraisons, entrées, sorties…) – pouvoir de l'administrateur" },
  { cle: 'donnees.supprimer', groupe: 'Corrections', libelle: "Supprimer des saisies (elles vont dans la corbeille, d'où il peut les restaurer) – pouvoir de l'administrateur" },
  { cle: 'parametres.gerer', groupe: 'Administration', libelle: 'Modifier l\'entête et les paramètres' },
  { cle: 'agences.gerer', groupe: 'Administration', libelle: 'Créer et modifier les agences' },
  { cle: 'utilisateurs.gerer', groupe: 'Administration', libelle: 'Gérer les utilisateurs et les rôles' },
  { cle: 'audit.voir', groupe: 'Administration', libelle: "Consulter le journal d'audit" },
  { cle: 'stockage.gerer', groupe: 'Administration', libelle: 'Gérer le stockage et la connexion cloud' },
];
const CLES = PERMISSIONS.map((p) => p.cle);
/** Droits réservés à l'administration centrale (sans objet pour un responsable rattaché à une agence). */
const CENTRALES = ['parametres.gerer', 'utilisateurs.gerer', 'stockage.gerer', 'agences.gerer'];
/** Droits de l'ancienne gestion de stock → droits équivalents de la gestion par bons de commande. */
const ANCIENS_DROITS = {
  'stock.saisir': ['stock.bons', 'stock.entrees', 'stock.livrer'], 'stock.valider': ['stock.corriger'], 'stock.inventaire': ['stock.corriger'],
  'stock.pertes': ['stock.corriger'], 'stock.transferer': [], 'stock.articles': ['stock.referentiel'],
};
const traduireDroits = (liste) => [...new Set(liste.flatMap((p) => ANCIENS_DROITS[p] || [p]))];
const CLES_RESPONSABLE = CLES.filter((c) => !CENTRALES.includes(c));
/** Tout ce qui touche à l'argent (banque, caisse, états et prévisions de trésorerie) : jamais pour un gestionnaire. */
const GROUPES_ARGENT = ['Banque', 'Caisse', 'Pilotage', 'Budget']; // le budget des bons est de l'argent : jamais pour un gestionnaire
const ARGENT = PERMISSIONS.filter((p) => GROUPES_ARGENT.includes(p.groupe)).map((p) => p.cle);
const CLES_GESTIONNAIRE = CLES_RESPONSABLE.filter((c) => !ARGENT.includes(c));

const ROLES_DEFAUT = [
  { _id: 'admin', nom: 'Administrateur', description: 'Tous les droits (rôle protégé)', permissions: CLES, systeme: true },
  {
    _id: 'saisie', nom: 'Agent de saisie', description: 'Saisie bancaire et caisse, consultation des états',
    permissions: ['banque.voir', 'banque.saisir', 'fournisseurs.gerer', 'caisse.voir', 'caisse.saisir', 'caisse.cloturer', 'pv.voir', 'pv.saisir', 'etats.voir', 'previsions.voir', 'previsions.modifier'],
  },
  { _id: 'lecture', nom: 'Consultation', description: 'Lecture et impression uniquement', permissions: ['banque.voir', 'caisse.voir', 'pv.voir', 'etats.voir', 'previsions.voir'] },
  {
    _id: 'responsable-agence', nom: "Responsable d'agence", description: "Toutes les opérations de son agence (banque, caisse, stock), sans voir les autres agences",
    permissions: ['banque.voir', 'banque.saisir', 'banque.annuler', 'fournisseurs.gerer', 'comptes.gerer', 'caisse.voir', 'caisse.saisir', 'caisse.annuler', 'caisse.cloturer',
      'pv.voir', 'pv.saisir', 'etats.voir', 'previsions.voir', 'previsions.modifier', 'audit.voir',
      'stock.voir', 'stock.bons', 'stock.entrees', 'stock.livrer', 'stock.sorties', 'stock.corriger', 'stock.etats', 'stock.referentiel', 'budget.voir', 'budget.saisir'],
  },
  {
    _id: 'magasinier', nom: 'Magasinier', description: 'Entrées en stock et livraisons aux unités',
    permissions: ['stock.voir', 'stock.entrees', 'stock.livrer'],
  },
];

function createDroits(store) {
  /** Crée les rôles par défaut s'ils n'existent pas (sans écraser les modifications). */
  async function initialiser() {
    for (const r of ROLES_DEFAUT) {
      const { _id, ...reste } = r;
      if (!(await store.col('roles').findOne({ _id }))) await store.col('roles').updateOne({ _id }, { $set: { ...reste, semence: true, creeLe: new Date().toISOString() } }, { upsert: true });
    }
    // Remplacement de l'ancienne gestion de stock : droits convertis (idempotent).
    const anciens = Object.keys(ANCIENS_DROITS);
    for (const col of ['roles', 'utilisateurs']) {
      for (const d of await store.col(col).find({})) {
        for (const champ of ['permissions', 'permissionsPerso']) {
          if (Array.isArray(d[champ]) && d[champ].some((p) => anciens.includes(p))) await store.col(col).updateOne({ _id: d._id }, { $set: { [champ]: traduireDroits(d[champ]) } });
        }
      }
    }
  }

  /** Droits d'un utilisateur : tous pour l'administrateur, sinon ceux cochés sur son compte (ou ceux de son rôle). */
  async function permissionsUtilisateur(u) {
    if (!u || u.role === 'admin') return CLES.slice();
    if (Array.isArray(u.permissionsPerso || u.permissions)) {
      const liste = traduireDroits(u.permissionsPerso || u.permissions);
      if (liste.includes('budget.saisir')) liste.push('budget.voir'); // saisir un budget suppose de le voir
      // Les droits d'administration centrale ne vont jamais à un compte non administrateur (même sans agence).
      return CLES.filter((c) => liste.includes(c) && !CENTRALES.includes(c) && (u.role !== 'gestionnaire' || !ARGENT.includes(c)));
    }
    const r = await permissionsDe(u.role);
    return r.filter((c) => !CENTRALES.includes(c) && (u.role !== 'gestionnaire' || !ARGENT.includes(c)));
  }

  async function permissionsDe(roleId) {
    if (roleId === 'admin') return CLES.slice();
    const r = await store.col('roles').findOne({ _id: roleId });
    return r ? traduireDroits(r.permissions || []).filter((p) => CLES.includes(p)) : [];
  }

  return { initialiser, permissionsDe, permissionsUtilisateur };
}

module.exports = { traduireDroits, PERMISSIONS, CLES, CLES_RESPONSABLE, CLES_GESTIONNAIRE, ARGENT, CENTRALES, ROLES_DEFAUT, createDroits };
