// Tax calculation — mirror of backend formulas, runs offline.

export function calcTCL(superficie, taux) {
  const s = Number(superficie) || 0;
  const t = Number(taux) || 0;
  return +(s * t).toFixed(3);
}

export function calcOPVP(longueur, largeur, taux, nbJours = 365) {
  const l = Number(longueur) || 0;
  const w = Number(largeur)  || 0;
  const t = Number(taux)     || 0;
  const surface = l * w;
  return +(surface * t * (nbJours / 365)).toFixed(3);
}

export function calcTP(items, baremesTP) {
  if (!Array.isArray(items)) return 0;
  const sum = items.reduce((acc, it) => {
    const surface = (Number(it.longueur) || 0) * (Number(it.largeur) || 0);
    const taux = baremesTP?.[it.type]?.taux ?? 0;
    return acc + surface * taux;
  }, 0);
  return +sum.toFixed(3);
}

export function calcAll(record, baremes) {
  const tcl  = baremes?.TCL?.default?.taux  ?? 0;
  const opvp = baremes?.OPVP?.default?.taux ?? 0;
  const tclMontant  = calcTCL(record.superficie_tcl, tcl);
  const opvpMontant = calcOPVP(record.opvp_longueur, record.opvp_largeur, opvp);
  const tpMontant   = calcTP(record.tp_items || [], baremes?.TP || {});
  return {
    montant_tcl_estime:  tclMontant,
    montant_opvp_estime: opvpMontant,
    montant_tp_estime:   tpMontant,
    total:               +(tclMontant + opvpMontant + tpMontant).toFixed(3),
  };
}
