import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileCheck2,
  History,
  Landmark,
  Printer,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import {
  getPaymentByReceiptNumber,
  getPayments,
} from '../utils/storage';
import { formatCurrencyINR } from '../utils/taxCalculator';

function buildDownloadableReceiptHtml(receipt, ownerName, citizenId) {
  const breakdown = receipt.breakdown || {
    assessedAnnualTax: receipt.amountPaid,
    baseDuesSettled: receipt.amountPaid,
    penalty: 0,
    earlyRebate: 0,
    totalPaid: receipt.amountPaid,
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>PTMS Receipt - ${receipt.receiptNumber}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 32px; background: #f8fafc; }
    .sheet { max-width: 780px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f2744; padding-bottom: 16px; margin-bottom: 22px; }
    .title { font-size: 20px; font-weight: 700; color: #0f2744; margin: 0 0 4px; }
    .sub { font-size: 13px; color: #475569; margin: 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 22px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 12px; }
    .label { font-size: 11px; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }
    .val { font-size: 14px; font-weight: 600; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; font-size: 14px; }
    th.num, td.num { text-align: right; }
    .total-row td { font-size: 16px; font-weight: 700; background: #f2f5fa; color: #0f2744; border-bottom: 0; }
    .footer { margin-top: 24px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <h1 class="title">Property Tax Management System (PTMS)</h1>
        <p class="sub">Digital Property Tax Receipt · Citizen Self-Service Portal</p>
      </div>
      <div style="text-align:right;">
        <div class="label">Receipt Number</div>
        <div class="val">${receipt.receiptNumber}</div>
      </div>
    </div>
    <div class="grid">
      <div class="box"><div class="label">Owner Name</div><div class="val">${ownerName} (${citizenId})</div></div>
      <div class="box"><div class="label">Transaction Reference</div><div class="val">${receipt.transactionId}</div></div>
      <div class="box"><div class="label">Property ID</div><div class="val">${receipt.propertyId} — ${receipt.propertyName}</div></div>
      <div class="box"><div class="label">Payment Date &amp; Mode</div><div class="val">${receipt.paymentDate} · ${receipt.paymentMethod}</div></div>
      <div class="box" style="grid-column: 1 / -1;"><div class="label">Property Address</div><div class="val">${receipt.propertyAddress || ''} (${receipt.ward || ''})</div></div>
    </div>
    <table>
      <thead>
        <tr><th>Payment Breakdown (${receipt.assessmentYear})</th><th class="num">Amount (INR)</th></tr>
      </thead>
      <tbody>
        <tr><td>Assessed Annual Property Tax</td><td class="num">${formatCurrencyINR(breakdown.assessedAnnualTax)}</td></tr>
        <tr><td>Base Tax Dues Settled</td><td class="num">${formatCurrencyINR(breakdown.baseDuesSettled)}</td></tr>
        <tr><td>Applicable Penalty</td><td class="num">+ ${formatCurrencyINR(breakdown.penalty || 0)}</td></tr>
        <tr><td>Early Settlement Rebate</td><td class="num">- ${formatCurrencyINR(breakdown.earlyRebate || 0)}</td></tr>
        <tr class="total-row"><td>Total Paid</td><td class="num">${formatCurrencyINR(breakdown.totalPaid)}</td></tr>
      </tbody>
    </table>
    <div class="footer">
      Status: ${receipt.status} · Recorded on ${receipt.paymentDate}.
    </div>
  </div>
</body>
</html>`;
}

export default function DigitalReceiptPage() {
  const { receiptNumber } = useParams();
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [payments] = useState(() => getPayments(user?.id));
  const activeReceipt = useMemo(() => {
    if (receiptNumber) {
      return getPaymentByReceiptNumber(user?.id, receiptNumber);
    }
    return payments[0] || null;
  }, [user?.id, receiptNumber, payments]);

  if (!activeReceipt) {
    return (
      <div>
        <PageHeader
          kicker="Digital Tax Receipts"
          title="Digital Receipts"
          subtitle="Receipts are generated exclusively for valid recorded property tax payments."
          actions={
            <Button
              variant="outline"
              icon={History}
              onClick={() => navigate('/history')}
            >
              Payment History
            </Button>
          }
        />

        <section className="ptms-card ptms-empty-card">
          <FileCheck2
            size={30}
            className="ptms-icon-muted"
            aria-hidden="true"
          />
          <h2 className="ptms-section-title">No Digital Receipts Available</h2>
          <p className="ptms-section-desc">
            {receiptNumber
              ? `No valid payment record matched receipt "${receiptNumber}".`
              : 'No payment records available. A digital receipt can only be generated when a valid payment record exists.'}
          </p>
          <div className="ptms-btn-group">
            <Button
              variant="teal"
              icon={History}
              onClick={() => navigate('/history')}
            >
              View Payment History
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
            >
              Return to Dashboard
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const ownerName =
    activeReceipt.ownerName || user?.fullName || 'Citizen Owner';
  const citizenId = activeReceipt.citizenId || user?.citizenId || '';
  const breakdown = activeReceipt.breakdown || {
    assessedAnnualTax: activeReceipt.amountPaid,
    baseDuesSettled: activeReceipt.amountPaid,
    penalty: 0,
    earlyRebate: 0,
    totalPaid: activeReceipt.amountPaid,
  };

  function handlePrint() {
    window.print();
  }

  function handleDownload() {
    const htmlContent = buildDownloadableReceiptHtml(
      activeReceipt,
      ownerName,
      citizenId
    );
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeReceipt.receiptNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="ptms-no-print">
        <PageHeader
          kicker={`Digital Receipt · ${activeReceipt.receiptNumber}`}
          title="Digital Tax Receipt"
          subtitle="Printable and downloadable municipal tax receipt linked to a valid recorded payment."
          actions={
            <>
              <Button
                variant="outline"
                icon={ArrowLeft}
                onClick={() => navigate('/history')}
              >
                Payment History
              </Button>
              <Button
                variant="secondary"
                icon={Printer}
                onClick={handlePrint}
              >
                Print Receipt
              </Button>
              <Button
                variant="teal"
                icon={Download}
                onClick={handleDownload}
              >
                Download Receipt
              </Button>
            </>
          }
        />

        <section
          className="ptms-toolbar"
          aria-label="Select digital receipt"
        >
          <div className="ptms-receipt-selector__label">
            <FileCheck2 size={17} className="ptms-icon-teal" aria-hidden="true" />
            <span>Select Transaction Receipt:</span>
          </div>

          <select
            className="ptms-filter-select"
            value={activeReceipt.receiptNumber}
            onChange={(e) => navigate(`/receipts/${e.target.value}`)}
            aria-label="Choose transaction receipt to display"
          >
            {payments.map((txn) => (
              <option key={txn.receiptNumber} value={txn.receiptNumber}>
                {txn.receiptNumber} · {txn.propertyId} ·{' '}
                {formatCurrencyINR(txn.amountPaid)} ({txn.paymentDate})
              </option>
            ))}
          </select>
        </section>
      </div>

      <article
        className="ptms-receipt-sheet"
        aria-label="Printable property tax receipt"
      >
        <header className="ptms-receipt-header">
          <div className="ptms-receipt-brand">
            <span className="ptms-receipt-emblem" aria-hidden="true">
              <Landmark size={22} />
            </span>
            <div>
              <h2 className="ptms-receipt-title">
                Property Tax Management System (PTMS)
              </h2>
              <p className="ptms-receipt-sub">
                Municipal Revenue &amp; Citizen Services · Digital Tax Receipt
              </p>
            </div>
          </div>

          <div className="ptms-receipt-ref-box">
            <div className="ptms-receipt-ref-label">Receipt Number</div>
            <div className="ptms-receipt-ref-value mono-id">
              {activeReceipt.receiptNumber}
            </div>
            <div className="ptms-receipt-status">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>{activeReceipt.status}</span>
            </div>
          </div>
        </header>

        <section className="ptms-receipt-grid">
          <div className="ptms-kv-item">
            <div className="ptms-kv-item__label">Property Owner</div>
            <div className="ptms-kv-item__value">{ownerName}</div>
          </div>
          <div className="ptms-kv-item">
            <div className="ptms-kv-item__label">Citizen ID</div>
            <div className="ptms-kv-item__value mono-id">{citizenId}</div>
          </div>
          <div className="ptms-kv-item">
            <div className="ptms-kv-item__label">Owner Contact</div>
            <div className="ptms-kv-item__value">
              {user?.email} · {user?.phone}
            </div>
          </div>
          <div className="ptms-kv-item">
            <div className="ptms-kv-item__label">Transaction Reference</div>
            <div className="ptms-kv-item__value mono-id">
              {activeReceipt.transactionId}
            </div>
          </div>
          <div className="ptms-kv-item">
            <div className="ptms-kv-item__label">Property ID</div>
            <div className="ptms-kv-item__value mono-id">
              {activeReceipt.propertyId}
            </div>
          </div>
          <div className="ptms-kv-item">
            <div className="ptms-kv-item__label">Payment Date &amp; Mode</div>
            <div className="ptms-kv-item__value tabular-nums">
              {activeReceipt.paymentDate} · {activeReceipt.paymentMethod}
            </div>
          </div>
        </section>

        <div className="ptms-kv-item ptms-receipt-address">
          <div className="ptms-kv-item__label">
            Assessed Property &amp; Address
          </div>
          <div className="ptms-kv-item__value">
            {activeReceipt.propertyName} ({activeReceipt.propertyType}) ·{' '}
            {activeReceipt.propertyAddress} · {activeReceipt.ward}
          </div>
        </div>

        <h3 className="ptms-section-title">
          Payment Breakdown ({activeReceipt.assessmentYear})
        </h3>

        <ul className="ptms-ledger-list">
          <li className="ptms-ledger-row">
            <span className="ptms-ledger-row__label">
              Assessed Annual Property Tax
            </span>
            <span className="ptms-ledger-row__value">
              {formatCurrencyINR(breakdown.assessedAnnualTax)}
            </span>
          </li>
          <li className="ptms-ledger-row">
            <span className="ptms-ledger-row__label">
              Base Property Tax Dues Settled
            </span>
            <span className="ptms-ledger-row__value">
              {formatCurrencyINR(breakdown.baseDuesSettled)}
            </span>
          </li>
          <li className="ptms-ledger-row">
            <span className="ptms-ledger-row__label">Applicable Penalty</span>
            <span className="ptms-ledger-row__value">
              + {formatCurrencyINR(breakdown.penalty || 0)}
            </span>
          </li>
          <li className="ptms-ledger-row ptms-ledger-row--deduction">
            <span className="ptms-ledger-row__label">
              Early Settlement Rebate
            </span>
            <span className="ptms-ledger-row__value">
              − {formatCurrencyINR(breakdown.earlyRebate || 0)}
            </span>
          </li>
          <li className="ptms-ledger-row ptms-ledger-row--total">
            <span className="ptms-ledger-row__label">Total Amount Paid</span>
            <span className="ptms-ledger-row__value">
              {formatCurrencyINR(breakdown.totalPaid)}
            </span>
          </li>
        </ul>

        <footer className="ptms-receipt-footer">
          <span>{activeReceipt.note || 'Recorded property tax payment'}</span>
          <span>PTMS Citizen Portal · Browser localStorage</span>
        </footer>
      </article>
    </div>
  );
}
