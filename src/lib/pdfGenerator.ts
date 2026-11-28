import { jsPDF } from 'jspdf';
import type { CalculatorInput, CalculatorResult, PaymentRecord } from '../types/solar';
import { formatPkr } from './calculator';

interface QuotationPdfPayload {
  quotationRef: string;
  customerName: string;
  phone: string;
  locality: string;
  input: CalculatorInput;
  result: CalculatorResult;
}

function addDocumentHeader(doc: jsPDF, title: string, subtitle: string, refCode: string) {
  doc.setFillColor(13, 31, 24);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GREEN ENERGY SKARDU', 16, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(198, 224, 212);
  doc.text('Yadgar Chowk, Main Aliabad Road, Skardu, Gilgit-Baltistan', 16, 22);
  doc.text('Solar Installations  |  Hybrid Inverters  |  DC Converters & Tools', 16, 27);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(refCode, 194, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Issued: ${new Date().toLocaleDateString('en-PK')}`, 194, 21, { align: 'right' });

  doc.setTextColor(17, 24, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title, 16, 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 89, 83);
  doc.text(subtitle, 16, 52);
}

export function downloadQuotationPdf(payload: QuotationPdfPayload): void {
  const { quotationRef, customerName, phone, locality, input, result } = payload;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  addDocumentHeader(
    doc,
    'Official Solar System Quotation',
    'Prepared for high-altitude snow-load and sub-zero operation in Gilgit-Baltistan.',
    quotationRef
  );

  // Client Box
  doc.setDrawColor(225, 230, 227);
  doc.setFillColor(247, 248, 247);
  doc.roundedRect(16, 58, 178, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 21);
  doc.text('Client Details', 21, 65);
  doc.text('System Summary', 112, 65);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(55, 65, 60);
  doc.text(`Name: ${customerName || 'Valued Client'}`, 21, 71);
  doc.text(`Phone: ${phone || 'Provided at Survey'}`, 21, 76);
  doc.text(`Location: ${locality}`, 21, 81);

  doc.text(`System Capacity: ${result.recommendedKw} kWp (${input.propertyType})`, 112, 71);
  doc.text(`Net Metering: ${input.netMetering ? 'Enabled (Bi-Directional)' : 'Zero-Export Hybrid'}`, 112, 76);
  doc.text(`Est. Payback: ${result.paybackYears} Years`, 112, 81);

  // Bill of Materials Table
  let y = 94;
  doc.setFillColor(20, 107, 71);
  doc.rect(16, y, 178, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Item / Specification', 20, y + 5.5);
  doc.text('Qty / Rating', 124, y + 5.5);
  doc.text('Amount (PKR)', 190, y + 5.5, { align: 'right' });

  y += 12;
  const rows: Array<[string, string, string]> = [
    [
      'N-Type TOPCon Bifacial Solar Panels (585W Dual-Glass)',
      `${result.panelsCount} Panels`,
      formatPkr(result.panelsCount * 26500),
    ],
    [
      result.inverterModel,
      `${result.recommendedKw} kW Rating`,
      formatPkr(
        result.recommendedKw <= 4
          ? 175000
          : result.recommendedKw <= 6
          ? 245000
          : result.recommendedKw <= 10
          ? 395000
          : Math.round(result.recommendedKw * 38000)
      ),
    ],
    [
      'LiFePO4 Sub-Zero Lithium Storage Bank (Self-Heating BMS)',
      `${result.batteryKwh} kWh`,
      formatPkr(Math.round(result.batteryKwh / 5.12) * 285000),
    ],
    [
      'Snow-Load GI Structure, DC/AC Surge Arresters, Copper Earthing & Tools',
      'Complete Kit',
      formatPkr(Math.round(result.recommendedKw * 24000 + 38000)),
    ],
    [
      'Skardu Engineering Installation, Commissioning & Smart Wi-Fi Setup',
      'Turnkey',
      formatPkr(result.installationCostPkr),
    ],
  ];

  doc.setTextColor(17, 24, 21);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  rows.forEach(([item, qty, price], idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(249, 250, 249);
      doc.rect(16, y - 4.5, 178, 9, 'F');
    }
    doc.text(item.slice(0, 56), 20, y);
    doc.text(qty, 124, y);
    doc.text(price, 190, y, { align: 'right' });
    y += 10;
  });

  // Total Box
  y += 4;
  doc.setDrawColor(20, 107, 71);
  doc.setFillColor(241, 247, 244);
  doc.roundedRect(16, y, 178, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 21);
  doc.text('Total Turnkey Project Investment', 21, y + 9);
  doc.setTextColor(20, 107, 71);
  doc.setFontSize(13);
  doc.text(formatPkr(result.totalCostPkr), 190, y + 9, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 89, 83);
  doc.text(
    `Estimated Annual Bill Savings: ${formatPkr(result.annualSavingsPkr)} / yr  |  25-Yr Net Benefit: ${formatPkr(result.twentyFiveYearSavingsPkr)}`,
    21,
    y + 17
  );

  // Terms
  y += 32;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 21);
  doc.text('Warranty & Validity Terms', 16, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 89, 83);
  const terms = [
    '1. 25-year linear performance warranty on Tier-1 N-Type Bifacial PV modules.',
    '2. 5-year standard warranty on hybrid MPPT inverters & DC-DC converters; 7-year / 6,000-cycle warranty on LiFePO4 storage.',
    '3. Quotation valid for 14 days from issue date subject to final roof / site physical audit in Skardu & GB.',
    '4. Booking deposit of 10% secures equipment allocation at current PKR rates.',
  ];
  terms.forEach((line, idx) => {
    doc.text(line, 16, y + 6 + idx * 5);
  });

  doc.save(`GreenEnergy_Skardu_Quotation_${quotationRef}.pdf`);
}

export function downloadBillComparisonPdf(
  customerName: string,
  locality: string,
  input: CalculatorInput,
  result: CalculatorResult
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ref = `CMP-${Date.now().toString().slice(-6)}`;

  addDocumentHeader(
    doc,
    'Electric vs. Solar Bill Comparison Report',
    `Prepared for ${customerName || 'Client'} (${locality}) — Tariff Basis: PKR ${input.tariffRatePkr}/kWh`,
    ref
  );

  // Summary cards
  const metrics = [
    ['Current Monthly Grid Bill', formatPkr(result.monthlyGridBillPkr)],
    ['Projected Solar Net Bill', formatPkr(result.monthlySolarNetBillPkr)],
    ['Monthly Bill Reduction', formatPkr(result.monthlySavingsPkr)],
    ['Estimated Payback Period', `${result.paybackYears} Years`],
    ['25-Year Cumulative Net Savings', formatPkr(result.twentyFiveYearSavingsPkr)],
    ['Annual CO2 Emissions Avoided', `${result.annualCo2Kg.toLocaleString('en-PK')} kg / yr`],
  ];

  let y = 62;
  metrics.forEach(([label, value], i) => {
    const colX = i % 2 === 0 ? 16 : 108;
    const rowY = y + Math.floor(i / 2) * 18;
    doc.setDrawColor(225, 230, 227);
    doc.setFillColor(248, 249, 248);
    doc.roundedRect(colX, rowY, 86, 14, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(75, 89, 83);
    doc.text(label, colX + 4, rowY + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 21);
    doc.text(value, colX + 4, rowY + 11.2);
  });

  // Projection Table
  y = 122;
  doc.setFillColor(13, 31, 24);
  doc.rect(16, y, 178, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Milestone Year', 20, y + 5.5);
  doc.text('Grid-Only Spend', 80, y + 5.5, { align: 'right' });
  doc.text('Solar Total Spend', 135, y + 5.5, { align: 'right' });
  doc.text('Cumulative Savings', 190, y + 5.5, { align: 'right' });

  y += 12;
  doc.setFont('helvetica', 'normal');
  const milestoneYears = [1, 3, 5, 10, 15, 20, 25];
  milestoneYears.forEach((yr, idx) => {
    const row = result.projections.find((p) => p.year === yr);
    if (!row) return;
    if (idx % 2 === 1) {
      doc.setFillColor(247, 248, 247);
      doc.rect(16, y - 4.5, 178, 8, 'F');
    }
    doc.setTextColor(17, 24, 21);
    doc.text(`Year ${row.year}`, 20, y);
    doc.text(formatPkr(row.gridCumulativePkr), 80, y, { align: 'right' });
    doc.text(formatPkr(row.solarCumulativePkr), 135, y, { align: 'right' });
    doc.setTextColor(20, 107, 71);
    doc.text(formatPkr(row.netSavingsPkr), 190, y, { align: 'right' });
    y += 9;
  });

  doc.save(`GreenEnergy_Bill_Comparison_${ref}.pdf`);
}

export function downloadPaymentReceiptPdf(
  payment: PaymentRecord,
  customerName: string,
  customerEmail: string
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  addDocumentHeader(
    doc,
    'Verified Payment Deposit Receipt',
    'Thank you for reserving your solar installation or equipment allocation with Green Energy Skardu.',
    payment.referenceCode
  );

  doc.setDrawColor(225, 230, 227);
  doc.setFillColor(247, 248, 247);
  doc.roundedRect(16, 60, 178, 56, 2, 2, 'FD');

  const lines: Array<[string, string]> = [
    ['Receipt Reference', payment.referenceCode],
    ['Payment ID', payment.paymentId],
    ['Payer Name', customerName || 'Valued Client'],
    ['Email', customerEmail || 'Verified Account'],
    ['Payment Channel', payment.method.toUpperCase().replace('_', ' ')],
    ['Amount Paid', formatPkr(payment.amountPkr)],
    ['Status', payment.status.toUpperCase()],
  ];

  let y = 69;
  lines.forEach(([k, v]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(75, 89, 83);
    doc.text(k, 22, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 24, 21);
    doc.text(v, 188, y, { align: 'right' });
    y += 7;
  });

  doc.save(`GreenEnergy_Receipt_${payment.referenceCode}.pdf`);
}
