// Configured Local Tax Estimation Rules (For Prototype Estimation Only)

export const ZONE_RATES = {
  'Zone A': { label: 'Zone A — Prime Urban Corridor', ratePerSqFt: 12.0 },
  'Zone B': { label: 'Zone B — Developed Residential', ratePerSqFt: 9.5 },
  'Zone C': { label: 'Zone C — Developing Suburban', ratePerSqFt: 7.0 },
};

export const PROPERTY_TYPE_MULTIPLIERS = {
  Residential: { label: 'Residential', multiplier: 1.0 },
  'Mixed-Use': { label: 'Mixed-Use', multiplier: 1.35 },
  Commercial: { label: 'Commercial', multiplier: 1.8 },
};

export const OCCUPANCY_FACTORS = {
  'Self-Occupied': { label: 'Self-Occupied', factor: 1.0 },
  'Rented / Tenanted': { label: 'Rented / Tenanted', factor: 1.25 },
  Vacant: { label: 'Vacant / Unoccupied', factor: 0.85 },
};

export const CIVIC_CESS_RATE = 0.08;
export const EARLY_REBATE_RATE = 0.05;

export function getAgeDepreciationRate(ageYears) {
  const age = Math.max(0, Number(ageYears) || 0);
  if (age <= 5) return 0;
  if (age <= 15) return 0.1;
  if (age <= 30) return 0.2;
  return 0.3;
}

export function calculatePropertyTax({
  builtUpAreaSqFt,
  zone,
  propertyType,
  occupancy,
  buildingAgeYears,
  applyEarlyRebate = false,
}) {
  const area = Number(builtUpAreaSqFt);
  const age = Number(buildingAgeYears);
  const zoneInfo = ZONE_RATES[zone];
  const typeInfo = PROPERTY_TYPE_MULTIPLIERS[propertyType];
  const occupancyInfo = OCCUPANCY_FACTORS[occupancy];

  if (
    !zoneInfo ||
    !typeInfo ||
    !occupancyInfo ||
    !Number.isFinite(area) ||
    area <= 0 ||
    !Number.isFinite(age) ||
    age < 0
  ) {
    return null;
  }

  const zoneRate = zoneInfo.ratePerSqFt;
  const typeMultiplier = typeInfo.multiplier;
  const occupancyFactor = occupancyInfo.factor;
  const depreciationRate = getAgeDepreciationRate(age);

  const grossBaseTax = Math.round(
    area * zoneRate * typeMultiplier * occupancyFactor
  );
  const depreciationAmount = Math.round(grossBaseTax * depreciationRate);
  const netBaseTax = Math.max(0, grossBaseTax - depreciationAmount);
  const civicCess = Math.round(netBaseTax * CIVIC_CESS_RATE);
  const subtotalTax = netBaseTax + civicCess;
  const earlyRebateAmount = applyEarlyRebate
    ? Math.round(subtotalTax * EARLY_REBATE_RATE)
    : 0;
  const totalAnnualTax = Math.max(0, subtotalTax - earlyRebateAmount);

  return {
    area,
    zoneRate,
    typeMultiplier,
    occupancyFactor,
    depreciationRate,
    grossBaseTax,
    depreciationAmount,
    netBaseTax,
    civicCess,
    subtotalTax,
    earlyRebateAmount,
    totalAnnualTax,
  };
}

export function formatCurrencyINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}
