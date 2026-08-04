import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

const addHeader = (doc, title) => {
  // Dark header bar
  doc.setFillColor(11, 17, 32);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setFillColor(0, 191, 255);
  doc.rect(0, 28, 210, 2, 'F');

  doc.setTextColor(0, 191, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('SmartCharge AI', 14, 12);

  doc.setTextColor(176, 190, 197);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('AI-Based Smart Wireless Charging System for Electric Buses', 14, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 42);

  doc.setTextColor(176, 190, 197);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${format(new Date(), 'MMMM dd, yyyy HH:mm:ss')}`, 14, 50);
};

const addFooter = (doc) => {
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFillColor(11, 17, 32);
    doc.rect(0, 285, 210, 12, 'F');
    doc.setTextColor(176, 190, 197);
    doc.setFontSize(8);
    doc.text('SmartCharge AI — Confidential', 14, 292);
    doc.text(`Page ${i} of ${pageCount}`, 180, 292);
  }
};

export const generateChargingReport = (records, filter) => {
  const doc = new jsPDF();
  addHeader(doc, `Charging History Report — ${filter}`);

  // Summary stats
  const totalEnergy = records.reduce((s, r) => s + (r.energyDelivered || 0), 0).toFixed(2);
  const totalSessions = records.length;
  const avgDuration = records.length
    ? Math.round(records.reduce((s, r) => s + (r.chargingDuration || 0), 0) / records.length)
    : 0;
  const solarSessions = records.filter(r => r.energySource === 'Solar').length;

  doc.setFillColor(22, 32, 51);
  doc.roundedRect(14, 56, 182, 28, 3, 3, 'F');

  const stats = [
    { label: 'Total Sessions', value: totalSessions },
    { label: 'Total Energy (Wh)', value: totalEnergy },
    { label: 'Avg Duration (min)', value: avgDuration },
    { label: 'Solar Sessions', value: solarSessions },
  ];
  stats.forEach((s, i) => {
    const x = 14 + i * 46;
    doc.setTextColor(0, 191, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(String(s.value), x + 4, 70);
    doc.setTextColor(176, 190, 197);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(s.label, x + 4, 78);
  });

  // Table
  autoTable(doc, {
    startY: 92,
    head: [['Date', 'Vehicle', 'Start', 'End', 'Duration', 'Energy(Wh)', 'SOC Before', 'SOC After', 'Source', 'Status']],
    body: records.map(r => [
      format(new Date(r.chargingStartTime), 'MM/dd/yyyy'),
      r.vehicleId,
      format(new Date(r.chargingStartTime), 'HH:mm'),
      r.chargingEndTime ? format(new Date(r.chargingEndTime), 'HH:mm') : 'N/A',
      `${r.chargingDuration || 0} min`,
      r.energyDelivered,
      `${r.socBefore}%`,
      `${r.socAfter}%`,
      r.energySource,
      r.chargingStatus
    ]),
    styles: { fontSize: 8, cellPadding: 3, textColor: [220, 220, 220], fillColor: [22, 32, 51] },
    headStyles: { fillColor: [0, 80, 120], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: [26, 38, 64] },
    tableLineColor: [0, 191, 255],
    tableLineWidth: 0.1,
  });

  addFooter(doc);
  doc.save(`charging_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};

export const generateSystemReport = (battery, energy, status) => {
  const doc = new jsPDF();
  addHeader(doc, 'System Status Report');

  const sections = [
    {
      title: 'Battery Status',
      data: [
        ['Vehicle ID', battery?.vehicleId || 'N/A'],
        ['Voltage', `${battery?.voltage || 0} V`],
        ['Current', `${battery?.current || 0} A`],
        ['Power', `${battery?.power || 0} W`],
        ['Temperature', `${battery?.temperature || 0} °C`],
        ['SOC', `${battery?.soc || 0} %`],
        ['SOH', `${battery?.soh || 0} %`],
        ['Charging Status', battery?.chargingStatus || 'N/A'],
        ['Battery Health', battery?.batteryHealth || 'N/A'],
        ['Relay Status', battery?.relayStatus || 'N/A'],
      ]
    },
    {
      title: 'Energy Management',
      data: [
        ['Charging Source', energy?.chargingSource || 'N/A'],
        ['Solar Voltage', `${energy?.solarVoltage || 0} V`],
        ['Solar Current', `${energy?.solarCurrent || 0} A`],
        ['Solar Battery %', `${energy?.solarBatteryPercentage || 0} %`],
        ['Grid Status', energy?.gridStatus || 'N/A'],
        ['Today Solar Energy', `${energy?.todaySolarEnergyUsed || 0} Wh`],
        ['Today Grid Energy', `${energy?.todayGridEnergyUsed || 0} Wh`],
        ['Total Energy Delivered', `${energy?.totalEnergyDelivered || 0} Wh`],
      ]
    },
    {
      title: 'System Health',
      data: [
        ['ESP32 Connection', status?.esp32Connection || 'N/A'],
        ['Station Connection', status?.stationConnection || 'N/A'],
        ['Bus Connection', status?.busConnection || 'N/A'],
        ['Wireless Comm', status?.wirelessCommStatus || 'N/A'],
        ['Database Status', status?.databaseStatus || 'N/A'],
        ['API Status', status?.apiStatus || 'N/A'],
      ]
    }
  ];

  let y = 58;
  sections.forEach(section => {
    doc.setTextColor(0, 191, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(section.title, 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      body: section.data,
      styles: { fontSize: 9, cellPadding: 4, textColor: [220, 220, 220], fillColor: [22, 32, 51] },
      columnStyles: {
        0: { fontStyle: 'bold', textColor: [176, 190, 197], cellWidth: 70 },
        1: { textColor: [255, 255, 255] }
      },
      alternateRowStyles: { fillColor: [26, 38, 64] },
      tableLineColor: [0, 191, 255],
      tableLineWidth: 0.1,
    });
    y = doc.lastAutoTable.finalY + 10;
  });

  addFooter(doc);
  doc.save(`system_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};
