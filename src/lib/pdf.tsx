import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import { tzs } from './format';

const st = StyleSheet.create({
  page: { padding: 34, fontSize: 9, fontFamily: 'Helvetica', color: '#17231E' },
  brand: { fontSize: 10, color: '#0F6B4F', fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  h1: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 3, color: '#0F6B4F' },
  sub: { fontSize: 8, color: '#6B7A73', marginBottom: 5 },
  rule: { height: 2, backgroundColor: '#F2B33D', marginVertical: 8 },
  section: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#0F6B4F', marginTop: 9, marginBottom: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, borderBottomWidth: 0.5, borderBottomColor: '#E4E9E6' },
  label: { color: '#6B7A73', fontSize: 8 }, val: { fontFamily: 'Helvetica-Bold', maxWidth: '65%', textAlign: 'right', fontSize: 8 },
  totalBox: { marginTop: 8, padding: 10, backgroundColor: '#F0F7F3', borderRadius: 5 },
  totalLabel: { fontSize: 8, color: '#527064' },
  total: { fontSize: 17, fontFamily: 'Helvetica-Bold', color: '#0F6B4F', marginTop: 3 },
  balance: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#9A5B00', marginTop: 4 },
  receiptSignatures: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  receiptSignatureBox: { width: '46%', borderTopWidth: 1, borderTopColor: '#13201B', paddingTop: 4 },
  receiptSignatureImage: { width: '100%', height: 34, objectFit: 'contain' },
  receiptSignatureLabel: { fontSize: 7, color: '#6B7A73', marginTop: 2 },
  foot: { position: 'absolute', bottom: 20, left: 34, right: 34, fontSize: 7, color: '#6B7A73', textAlign: 'center' },
  sig: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 50 },
  sigBox: { width: '46%', borderTopWidth: 1, borderTopColor: '#13201B', paddingTop: 4, fontSize: 9 },
  contractSignatureImage: { width: '100%', height: 52, objectFit: 'contain', marginBottom: 4 },
  contractSignatureDate: { fontSize: 7, color: '#6B7A73', marginTop: 3 },
  p: { lineHeight: 1.5, color: '#13201B' }
});
const R = ({ a, b }: { a: string; b: string }) => <View style={st.row}><Text style={st.label}>{a}</Text><Text style={st.val}>{b || '—'}</Text></View>;
const d = (x?: string | null) => (x ? new Date(x).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—');

export function ContractDoc({ org, lease, rentSummary }: { org: string; lease: any; rentSummary?: any }) {
  const sig = (at?: string | null) => (at ? `Imesainiwa kidijitali: ${d(at)}` : 'Inasubiri sahihi');
  return (
    <Document title="Mkataba wa Upangishaji">
      <Page size="A4" style={st.page}>
        <Text style={st.brand}>MakaziFlow</Text>
        <Text style={st.h1}>MKATABA WA UPANGISHAJI</Text>
        <View style={st.rule} />
        <R a="Mwenye nyumba / Kampuni" b={org} />
        <R a="Mpangaji" b={lease.tenants?.full_name ?? ''} />
        <R a="Simu ya mpangaji" b={lease.tenants?.phone ?? '—'} />
        <R a="Jengo" b={`${lease.rooms?.buildings?.name ?? ''}${lease.rooms?.buildings?.city ? ', ' + lease.rooms.buildings.city : ''}`} />
        <R a="Chumba / Nyumba" b={lease.rooms?.code ?? ''} />
        <R a="Kodi" b={`${tzs(lease.rent_amount)} kwa mwezi`} />
        <R a="Amana" b={tzs(lease.deposit_amount)} />
        <R a="Muda wa upangishaji" b={`${d(lease.start_date)} hadi ${d(lease.end_date)}`} />
        <R a="Tarehe ya kulipa kila mwezi" b={`Tarehe ${lease.billing_day}`} />
        <Text style={st.section}>MUHTASARI WA KODI NA MALIPO</Text>
        <R a="Miezi ya kodi iliyolipwa" b={`${Number(rentSummary?.months_paid ?? 0)} ${Number(rentSummary?.months_paid ?? 0) === 1 ? 'mwezi' : 'miezi'}`} />
        <R a="Miezi iliyofikia muda wa kulipwa" b={String(rentSummary?.months_due ?? 0)} />
        <R a="Jumla ya kodi iliyolipwa" b={tzs(rentSummary?.rent_paid ?? 0)} />
        <R a="Salio la malipo ya mwezi" b={tzs(rentSummary?.partial_credit ?? 0)} />
        <R a="Imelipiwa hadi" b={Number(rentSummary?.months_paid ?? 0) > 0 ? d(rentSummary?.paid_through) : 'Bado'} />
        <R a="Deni / salio la kodi" b={tzs(rentSummary?.balance ?? 0)} />
        <Text style={st.section}>Masharti</Text>
        <Text style={st.p}>{lease.terms || 'Mpangaji atalipa kodi kabla ya tarehe iliyokubaliwa kila mwezi. Mpangaji atatunza nyumba na kuitumia kwa matumizi yaliyokubaliwa. Notisi ya kuhama itatolewa kwa maandishi kulingana na makubaliano ya pande zote.'}</Text>
        <View style={st.sig}>
          <View style={st.sigBox}>
            {lease.owner_signature ? <Image src={lease.owner_signature} style={st.contractSignatureImage} /> : <Text style={st.contractSignatureImage}>Saini inasubiri</Text>}
            <Text>Mwenye nyumba</Text>
            <Text style={st.contractSignatureDate}>{sig(lease.signed_by_owner_at)}</Text>
          </View>
          <View style={st.sigBox}>
            {lease.tenant_signature ? <Image src={lease.tenant_signature} style={st.contractSignatureImage} /> : <Text style={st.contractSignatureImage}>Saini inasubiri</Text>}
            <Text>Mpangaji</Text>
            <Text style={st.contractSignatureDate}>{sig(lease.signed_by_tenant_at)}</Text>
          </View>
        </View>
        <Text style={st.foot}>Imetengenezwa na MakaziFlow. Mkataba na njia ya kusaini vikaguliwe kisheria kabla ya matumizi rasmi.</Text>
      </Page>
    </Document>
  );
}

export function ReceiptDoc({ org, owner, r }: { org: string; owner?: any; r: any }) {
  const p = r.payments;
  const lease = p?.leases;
  const building = lease?.rooms?.buildings;
  const summary = r.summary ?? {};
  const paid = Number(p?.amount ?? 0);
  const start = lease?.start_date ? new Date(lease.start_date + 'T00:00:00Z') : null;
  const end = lease?.end_date ? new Date(lease.end_date + 'T00:00:00Z') : null;
  if (end) end.setUTCDate(end.getUTCDate() + 1);
  const leaseMonths = start && end
    ? Math.max(1, (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth())
    : 0;
  const totalDue = Number(summary.rent_due ?? (Number(lease?.rent_amount ?? 0) * leaseMonths));
  const totalPaid = Number(summary.rent_paid ?? paid);
  const balance = Number(summary.balance ?? Math.max(0, totalDue - totalPaid));
  const isRent = !['deposit', 'other'].includes(String(p?.payment_type ?? 'rent'));
  const paymentLabel = isRent ? 'Kodi ya pango' : p?.payment_type === 'deposit' ? 'Amana' : 'Malipo mengine';
  return (
    <Document title={`Risiti ${r.receipt_no}`}>
      <Page size="A4" style={st.page}>
        <Text style={st.brand}>MAKAZIFLOW</Text>
        <Text style={st.h1}>RISITI YA MALIPO YA KODI</Text>
        <Text style={st.sub}>NAKALA RASMI YA MALIPO • {r.receipt_no}</Text>
        <View style={st.rule} />
        <Text style={st.section}>TAARIFA ZA NYUMBA</Text>
        <R a="Jina la nyumba / Jengo" b={building?.name ?? org} />
        <R a="Anwani" b={[building?.address, building?.city, building?.region].filter(Boolean).join(', ')} />
        <R a="Namba ya nyumba / Chumba" b={lease?.rooms?.code ?? '—'} />
        <Text style={st.section}>TAARIFA ZA MWENYE NYUMBA</Text>
        <R a="Jina kamili" b={owner?.full_name ?? org} />
        <R a="Namba ya simu" b={owner?.phone ?? '—'} />
        <Text style={st.section}>TAARIFA ZA MPANGAJI</Text>
        <R a="Jina kamili" b={lease?.tenants?.full_name ?? '—'} />
        <R a="Namba ya simu" b={lease?.tenants?.phone ?? '—'} />
        <Text style={st.section}>TAARIFA ZA RISITI NA MALIPO</Text>
        <R a="Namba ya risiti" b={r.receipt_no} />
        <R a="Tarehe ya risiti" b={d(r.issued_at)} />
        <R a="Tarehe ya malipo" b={d(p?.paid_on)} />
        <R a="Aina ya malipo" b={paymentLabel} />
        <R a="Njia ya malipo" b={String(p?.method ?? '—')} />
        {p?.reference ? <R a="Namba ya muamala" b={p.reference} /> : null}
        <View style={st.totalBox}>
          {isRent ? <R a="Jumla ya kodi ya mkataba" b={tzs(totalDue)} /> : null}
          {isRent ? <R a="Jumla iliyolipwa hadi sasa" b={tzs(totalPaid)} /> : null}
          <View style={{ marginTop: 7 }}>
            <Text style={st.totalLabel}>KIASI KILICHOLIPWA KWENYE RISITI HII</Text>
            <Text style={st.total}>{tzs(paid)}</Text>
            {isRent ? <Text style={st.balance}>Salio la kodi ya mkataba: {tzs(balance)}</Text> : null}
          </View>
        </View>
        <View style={st.receiptSignatures}>
          <View style={st.receiptSignatureBox}>
            {lease?.owner_signature ? <Image src={lease.owner_signature} style={st.receiptSignatureImage} /> : <Text style={st.receiptSignatureImage}>—</Text>}
            <Text style={st.receiptSignatureLabel}>Saini ya mwenye nyumba</Text>
            <Text style={st.receiptSignatureLabel}>{d(lease?.signed_by_owner_at)}</Text>
          </View>
          <View style={st.receiptSignatureBox}>
            {lease?.tenant_signature ? <Image src={lease.tenant_signature} style={st.receiptSignatureImage} /> : <Text style={st.receiptSignatureImage}>—</Text>}
            <Text style={st.receiptSignatureLabel}>Saini ya mpangaji</Text>
            <Text style={st.receiptSignatureLabel}>{d(lease?.signed_by_tenant_at)}</Text>
          </View>
        </View>
        <Text style={st.foot}>Asante kwa kutumia MakaziFlow. Risiti hii imetolewa kielektroniki.</Text>
      </Page>
    </Document>
  );
}

export function ReportDoc({ org, rep }: { org: string; rep: any }) {
  const mn = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ago', 'Sep', 'Okt', 'Nov', 'Des'];
  return (
    <Document title={`Ripoti ${rep.year}`}>
      <Page size="A4" style={st.page}>
        <Text style={st.brand}>{org}</Text>
        <Text style={st.h1}>RIPOTI YA {rep.year}</Text>
        <View style={st.rule} />
        <R a="Jumla ya mapato ya kodi" b={tzs(rep.totalIncome)} />
        <R a="Jumla ya madeni" b={tzs(rep.totalDebt)} />
        <R a="Vyumba (jumla / vimepangishwa / wazi)" b={`${rep.rooms.total} / ${rep.rooms.occupied} / ${rep.rooms.available}`} />
        <R a="Wapangaji" b={String(rep.tenants)} />
        <R a="Mikataba hai" b={String(rep.activeLeases)} />
        <Text style={st.section}>Mapato kwa mwezi</Text>
        {rep.months.map((m: any, i: number) => <R key={m.month} a={mn[i]} b={tzs(m.total)} />)}
        <Text style={st.section}>Madeni kwa mpangaji</Text>
        {rep.debts.length === 0 ? <Text style={st.p}>Hakuna madeni.</Text> : rep.debts.map((x: any, i: number) => <R key={i} a={`${x.tenant} (${x.room})`} b={tzs(x.balance)} />)}
        <Text style={st.foot}>Imetengenezwa na MakaziFlow — {new Date().toLocaleDateString('en-GB')}</Text>
      </Page>
    </Document>
  );
}
