import type { CalculatorInput, CalculatorResult, YearlyProjection } from '../types/solar';

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function calculateSolarComparison(input: CalculatorInput): CalculatorResult {
  const bill = Math.max(3000, Math.min(2_000_000, Number(input.monthlyBillPkr) || 25000));
  const tariff = Math.max(12, Math.min(90, Number(input.tariffRatePkr) || 38));
  const monthlyUnitsKwh = Math.round(bill / tariff);

  // Skardu average effective yield ~130 kWh per kWp per month (high-altitude clarity adjusted for winter snow/clouds)
  const rawKw = monthlyUnitsKwh / 130;
  const propertyFactor =
    input.propertyType === 'commercial' || input.propertyType === 'agriculture' ? 1.1 : 1.0;

  // Snap to standard solar array sizes (2, 3, 5, 6, 8, 10, 12, 15, 20, 25, 30+)
  const standardSizes = [2, 3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50];
  const targetKw = rawKw * propertyFactor;
  const recommendedKw =
    standardSizes.find((s) => s >= targetKw) ?? Math.ceil(targetKw / 5) * 5;

  const panelWattage = 585;
  const panelsCount = Math.max(4, Math.ceil((recommendedKw * 1000) / panelWattage));
  const batteryKwh =
    input.backupHours <= 0
      ? 0
      : Math.max(5.12, Math.ceil((recommendedKw * input.backupHours * 0.35) / 5.12) * 5.12);

  // Realistic Skardu turnkey pricing (PKR): panels + structure + inverter + battery + protection tools
  const panelCost = panelsCount * 26500;
  const inverterCost =
    recommendedKw <= 4
      ? 175000
      : recommendedKw <= 6
      ? 245000
      : recommendedKw <= 10
      ? 395000
      : Math.round(recommendedKw * 38000);
  const batteryModules = Math.round(batteryKwh / 5.12);
  const batteryCost = batteryModules * 285000;
  const mountingAndToolsCost = Math.round(recommendedKw * 24000 + 38000);
  const equipmentCostPkr = panelCost + inverterCost + batteryCost + mountingAndToolsCost;
  const installationCostPkr = Math.round(recommendedKw * 14000 + 25000);
  const totalCostPkr = equipmentCostPkr + installationCostPkr;

  const generatedMonthlyKwh = recommendedKw * 135;
  const offsetRatio = input.netMetering
    ? Math.min(0.95, generatedMonthlyKwh / Math.max(1, monthlyUnitsKwh))
    : Math.min(0.84, (generatedMonthlyKwh * 0.88) / Math.max(1, monthlyUnitsKwh));

  const monthlySolarNetBillPkr = Math.max(
    650,
    Math.round(bill * (1 - offsetRatio))
  );
  const monthlySavingsPkr = Math.max(0, bill - monthlySolarNetBillPkr);
  const annualSavingsPkr = monthlySavingsPkr * 12;
  const paybackYears =
    annualSavingsPkr > 0 ? Number((totalCostPkr / annualSavingsPkr).toFixed(1)) : 6.5;

  // 25-year cumulative comparison (assuming 8.5% annual grid tariff escalation, 1% annual maintenance/battery reserve)
  const projections: YearlyProjection[] = [];
  let gridCumulative = 0;
  let solarCumulative = totalCostPkr;
  let annualGrid = bill * 12;
  let annualSolarResidual = monthlySolarNetBillPkr * 12;

  for (let year = 1; year <= 25; year++) {
    gridCumulative += annualGrid;
    const maintenance = year === 12 ? Math.round(batteryCost * 0.45) : Math.round(recommendedKw * 1800);
    solarCumulative += annualSolarResidual + maintenance;
    projections.push({
      year,
      gridCumulativePkr: Math.round(gridCumulative),
      solarCumulativePkr: Math.round(solarCumulative),
      netSavingsPkr: Math.round(gridCumulative - solarCumulative),
    });
    annualGrid *= 1.085;
    annualSolarResidual *= 1.04;
  }

  const twentyFiveYearSavingsPkr = projections[projections.length - 1]?.netSavingsPkr ?? 0;
  const annualCo2Kg = Math.round(generatedMonthlyKwh * 12 * 0.62);

  const inverterModel =
    recommendedKw <= 4
      ? 'GreenPower 3.6kW IP65 MPPT Hybrid'
      : recommendedKw <= 6
      ? 'GreenPower 6kW Dual-MPPT Hybrid'
      : recommendedKw <= 12
      ? 'GreenPower 10kW 3-Phase Hybrid'
      : `${recommendedKw}kW Parallel 3-Phase Hybrid Array`;

  return {
    monthlyUnitsKwh,
    recommendedKw,
    panelsCount,
    panelWattage,
    inverterModel,
    batteryKwh: Number(batteryKwh.toFixed(2)),
    equipmentCostPkr,
    installationCostPkr,
    totalCostPkr,
    monthlyGridBillPkr: bill,
    monthlySolarNetBillPkr,
    monthlySavingsPkr,
    annualSavingsPkr,
    paybackYears,
    twentyFiveYearSavingsPkr,
    annualCo2Kg,
    projections,
  };
}
