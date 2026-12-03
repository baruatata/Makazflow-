import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import { tzs } from './format';

const st = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: 'Helvetica', color: '#13201B' },
  brand: { fontSize: 10, color: '#0F6B4F', fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  h1: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 6, color: '#0F6B4F' },
  rule: { height: 2, backgroundColor: '#F2B33D', marginVertical: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 0.5, borderBottomColor: '#E4E9E6' },
  label: { color: '#6B7A73' }, val: { fontFamily: 'Helvetica-Bold', maxWidth: 300, textAlign: 'right' },
  h2: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginTop: 14, marginBottom: 4 },
  p: { lineHeight: 1.5, color: '#13201B' },
  sig: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 50 },
  sigBox: { width: '42%', borderTopWidth: 1, borderTopColor: '#13201B', paddingTop: 4, fontSize: 10 },
  receiptSignatures: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 },
  receiptSignatureBox: { width: '46%', borderTopWidth: 1, borderTopColor: '#13201B', paddingTop: 5 },
  receiptSignatureImage: { width: '100%', height: 42, objectFit: 'contain' },
  receiptSignatureLabel: { fontSize: 8, color: '#6B7A73', marginTop: 3 },
  foot: { position: 'absolute', bottom: 24, left: 40, right: 40, fontSize: 8, color: '#6B7A73', textAlign: 'center' }
});
const R = ({ a, b }: { a: string; b: string }) => <View style={st.row}><Text style={st.label}>{a}</Text><Text style={st.val}>{b}</Text></View>;
const d = (x?: string | null) => (x ? new Date(x).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—');

export function ContractDoc({ org, lease }: { org: string; lease: any }) {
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
        <Text style={st.h2}>Masharti</Text>
        <Text style={st.p}>{lease.terms || 'Mpangaji atalipa kodi kabla ya tarehe iliyokubaliwa kila mwezi. Mpangaji atatunza nyumba na kuitumia kwa matumizi yaliyokubaliwa. Notisi ya kuhama itatolewa kwa maandishi kulingana na makubaliano ya pande zote.'}</Text>
        <View style={st.sig}>
          <View style={st.sigBox}><Text>Mwenye nyumba</Text><Text style={{ color: '#6B7A73' }}>{sig(lease.signed_by_owner_at)}</Text></View>
          <View style={st.sigBox}><Text>Mpangaji</Text><Text style={{ color: '#6B7A73' }}>{sig(lease.signed_by_tenant_at)}</Text></View>
        </View>
        <Text style={st.foot}>Imetengenezwa na MakaziFlow. Mkataba na njia ya kusaini vikaguliwe kisheria kabla ya matumizi rasmi.</Text>
      </Page>
    </Document>
  );
}

export function ReceiptDoc({ org, r }: { org: string; r: any }) {
  const p = r.payments;
  return (
    <Document title={`Risiti ${r.receipt_no}`}>
      <Page size="A5" style={st.page}>
        <Text style={st.brand}>{org}</Text>
        <Text style={st.h1}>RISITI {r.receipt_no}</Text>
        <View style={st.rule} />
        <R a="Tarehe ya risiti" b={d(r.issued_at)} />
        <R a="Mpangaji" b={p?.leases?.tenants?.full_name ?? ''} />
        <R a="Jengo / Chumba" b={`${p?.leases?.rooms?.buildings?.name ?? ''} / ${p?.leases?.rooms?.code ?? ''}`} />
        <R a="Tarehe ya malipo" b={d(p?.paid_on)} />
        <R a="Njia ya malipo" b={String(p?.method ?? '')} />
        {p?.reference ? <R a="Namba ya muamala" b={p.reference} /> : null}
        <View style={[st.row, { borderBottomWidth: 0, marginTop: 8 }]}><Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 13 }}>Kiasi kilicholipwa</Text><Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 13, color: '#0F6B4F' }}>{tzs(p?.amount)}</Text></View>
        <View style={st.receiptSignatures}>
          <View style={st.receiptSignatureBox}>
            {p?.leases?.owner_signature ? <Image src={p.leases.owner_signature} style={st.receiptSignatureImage} /> : <Text style={st.receiptSignatureImage}>—</Text>}
            <Text style={st.receiptSignatureLabel}>Saini ya mwenye nyumba</Text>
            <Text style={st.receiptSignatureLabel}>{d(p?.leases?.signed_by_owner_at)}</Text>
          </View>
          <View style={st.receiptSignatureBox}>
            {p?.leases?.tenant_signature ? <Image src={p.leases.tenant_signature} style={st.receiptSignatureImage} /> : <Text style={st.receiptSignatureImage}>—</Text>}
            <Text style={st.receiptSignatureLabel}>Saini ya mpangaji</Text>
            <Text style={st.receiptSignatureLabel}>{d(p?.leases?.signed_by_tenant_at)}</Text>
          </View>
        </View>
        <Text style={st.foot}>Asante. Risiti hii imetolewa na MakaziFlow.</Text>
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
        <Text style={st.h2}>Mapato kwa mwezi</Text>
        {rep.months.map((m: any, i: number) => <R key={m.month} a={mn[i]} b={tzs(m.total)} />)}
        <Text style={st.h2}>Madeni kwa mpangaji</Text>
        {rep.debts.length === 0 ? <Text style={st.p}>Hakuna madeni.</Text> : rep.debts.map((x: any, i: number) => <R key={i} a={`${x.tenant} (${x.room})`} b={tzs(x.balance)} />)}
        <Text style={st.foot}>Imetengenezwa na MakaziFlow — {new Date().toLocaleDateString('en-GB')}</Text>
      </Page>
    </Document>
  );
}
