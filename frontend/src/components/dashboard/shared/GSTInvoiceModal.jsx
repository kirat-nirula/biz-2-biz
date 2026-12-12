import React from 'react';
import { Printer, ShieldCheck, FileText, Building2 } from 'lucide-react';
import Modal from '../../ui/Modal';
import StatusBadge from '../../ui/StatusBadge';
import { formatCurrency, formatDate } from '../../../utils/exportCSV';

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const GSTInvoiceModal = ({ order, onClose, buyerProfile, sellerProfile }) => {
  if (!order) return null;

  const subtotal = Number(order.total_price || 0);
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const grandTotal = subtotal + cgst + sgst;
  const unitPrice = order.quantity ? subtotal / Number(order.quantity) : subtotal;

  const orderRef = order.order_code || String(order.id || '').slice(-8);
  const invoiceNumber = `INV-${String(orderRef).replace(/[^A-Za-z0-9]/g, '')}`;
  const sellerName = order.vendor || sellerProfile?.company_name || 'Registered Supplier';
  const sellerGstin = sellerProfile?.gst_number || 'Not provided';
  const buyerName = order.buyer_company || buyerProfile?.company_name || 'Registered Buyer';
  const buyerGstin = buyerProfile?.gst_number || 'Not provided';

  const handlePrint = () => {
    const printWin = window.open('', '_blank', 'width=850,height=900');
    if (!printWin) {
      window.print();
      return;
    }
    printWin.opener = null;

    printWin.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
          <title>Tax Invoice ${escapeHtml(invoiceNumber)}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; color: #0c1f2c; padding: 36px; max-width: 780px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #091e2e; padding-bottom: 16px; margin-bottom: 24px; }
            .brand { font-size: 20px; font-weight: 800; color: #091e2e; }
            .badge { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #008766; letter-spacing: 0.08em; margin-top: 4px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
            .box { background: #f7faf9; border: 1px solid #dbe4e1; border-radius: 10px; padding: 14px; }
            .label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 4px; }
            .val { font-size: 14px; font-weight: 700; color: #091e2e; }
            .mono { font-family: monospace; font-size: 12px; color: #008766; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
            th { background: #091e2e; color: white; text-align: left; font-size: 11px; text-transform: uppercase; padding: 10px 12px; }
            td { border-bottom: 1px solid #e2e8f0; padding: 12px; font-size: 13px; }
            .right { text-align: right; }
            .totals { width: 300px; margin-left: auto; border: 1px solid #dbe4e1; border-radius: 10px; padding: 14px; background: #f7faf9; }
            .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
            .grand { border-top: 2px solid #cbd5e1; padding-top: 10px; margin-top: 8px; font-weight: 800; font-size: 16px; color: #091e2e; }
            .footer { margin-top: 40px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 14px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">BIZ 2 BIZ · TAX INVOICE</div>
              <div class="badge">GST Compliant B2B Document</div>
            </div>
            <div class="right">
              <div class="label">Invoice Number</div>
              <div class="val">${escapeHtml(invoiceNumber)}</div>
              <div style="font-size:12px;color:#64748b;margin-top:4px;">Order ${escapeHtml(orderRef)} · ${escapeHtml(formatDate(order.created_at))}</div>
            </div>
          </div>
          <div class="grid">
            <div class="box">
              <div class="label">Supplier (Billed From)</div>
              <div class="val">${escapeHtml(sellerName)}</div>
              <div class="mono">GSTIN: ${escapeHtml(sellerGstin)}</div>
            </div>
            <div class="box">
              <div class="label">Buyer (Billed To)</div>
              <div class="val">${escapeHtml(buyerName)}</div>
              <div class="mono">GSTIN: ${escapeHtml(buyerGstin)}</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item &amp; Description</th>
                <th class="right">Qty</th>
                <th class="right">Unit Price</th>
                <th class="right">Taxable Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>${escapeHtml(order.product_name)}</strong></td>
                <td class="right">${escapeHtml(order.quantity)}</td>
                <td class="right">${escapeHtml(formatCurrency(unitPrice))}</td>
                <td class="right"><strong>${escapeHtml(formatCurrency(subtotal))}</strong></td>
              </tr>
            </tbody>
          </table>
          <div class="totals">
            <div class="row"><span>Taxable Value</span><span>${escapeHtml(formatCurrency(subtotal))}</span></div>
            <div class="row"><span>CGST (9%)</span><span>${escapeHtml(formatCurrency(cgst))}</span></div>
            <div class="row"><span>SGST (9%)</span><span>${escapeHtml(formatCurrency(sgst))}</span></div>
            <div class="row grand"><span>Grand Total</span><span>${escapeHtml(formatCurrency(grandTotal))}</span></div>
          </div>
          <div class="footer">
            System-generated B2B Tax Invoice issued via BIZ 2 BIZ.
          </div>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => printWin.print(), 250);
  };

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      size="lg"
      icon={<FileText size={19} />}
      title={`GST Tax Invoice · ${invoiceNumber}`}
      subtitle={`Order ${orderRef} · Issued ${formatDate(order.created_at)}`}
      headerExtra={<StatusBadge status={order.status} />}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile px-4 py-2.5 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-muted text-xs font-semibold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
          >
            <Printer size={15} />
            Print / Save PDF
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-surface-subtle border border-brand-dark/8">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/50 mb-1.5 flex items-center gap-1.5">
              <Building2 size={12} /> Billed From (Supplier)
            </p>
            <p className="text-sm font-bold text-brand-dark">{sellerName}</p>
            <span className="inline-flex items-center gap-1 mt-2 font-mono text-[11px] font-semibold text-brand-mint-dark bg-brand-sage-soft px-2 py-0.5 rounded-md border border-brand-mint/20">
              <ShieldCheck size={12} /> GSTIN: {sellerGstin}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-surface-subtle border border-brand-dark/8">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/50 mb-1.5 flex items-center gap-1.5">
              <Building2 size={12} /> Billed To (Buyer)
            </p>
            <p className="text-sm font-bold text-brand-dark">{buyerName}</p>
            <span className="inline-flex items-center gap-1 mt-2 font-mono text-[11px] font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
              <ShieldCheck size={12} /> GSTIN: {buyerGstin}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-brand-dark/10 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-subtle border-b border-brand-dark/8 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-brand-dark/55">
              <tr>
                <th className="px-4 py-3">Item Description</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Unit Rate</th>
                <th className="px-4 py-3 text-right">Taxable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark/6">
              <tr>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-brand-dark">{order.product_name}</p>
                  <p className="text-[11px] text-brand-dark/50 mt-0.5">Standard B2B Tax Supply</p>
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-brand-dark/80">
                  {order.quantity}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-brand-dark/80">
                  {formatCurrency(unitPrice)}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-xs font-bold tabular-nums text-brand-dark">
                  {formatCurrency(subtotal)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <p className="text-xs text-brand-dark/60 max-w-xs leading-relaxed">
            Input Tax Credit (ITC) eligibility applies where valid buyer and supplier GSTINs are recorded on account profiles.
          </p>
          <div className="w-full sm:w-72 rounded-xl bg-surface-subtle border border-brand-dark/10 p-4 flex flex-col gap-2 text-xs">
            <div className="flex justify-between text-brand-dark/70 font-medium">
              <span>Taxable Subtotal</span>
              <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-brand-dark/60">
              <span>CGST (9%)</span>
              <span className="font-mono tabular-nums">{formatCurrency(cgst)}</span>
            </div>
            <div className="flex justify-between text-brand-dark/60">
              <span>SGST (9%)</span>
              <span className="font-mono tabular-nums">{formatCurrency(sgst)}</span>
            </div>
            <div className="h-px bg-brand-dark/10 my-1" />
            <div className="flex justify-between items-center text-sm font-bold text-brand-dark">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums text-brand-mint-dark text-base">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default GSTInvoiceModal;
