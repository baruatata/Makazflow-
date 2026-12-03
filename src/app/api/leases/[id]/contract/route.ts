import React from 'react';
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from '@react-pdf/renderer';
import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/auth';

export const runtime = 'nodejs';

const styles = StyleSheet.create({
  page: { padding: 38, fontSize: 10, color: '#17231d', fontFamily: 'Helvetica' },
  header: { borderBottomWidth: 2, borderBottomColor: '#176b4a', paddingBottom: 12, marginBottom: 18 },
  property: { fontSize: 17, fontWeight: 'bold', color: '#123d2d', marginBottom: 4 },
  address: { fontSize: 10, color: '#53645a', marginBottom: 8 },
  number: { fontSize: 10, color: '#176b4a', fontWeight: 'bold' },
  title: { fontSize: 15, fontWeight: 'bold', marginBottom: 14, textAlign: 'center' },
  section: { marginBottom: 12 },
  sectionTitle: { fontSize: 11, fontWeight: 'bold', color: '#176b4a', marginBottom: 7 },
  row: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 0.5, borderBottomColor: '#dce5df', paddingVertical: 6 },
  label: { color: '#64736a' },
  value: { fontWeight: 'bold', maxWidth: '62%', textAlign: 'right' },
  terms: { lineHeight: 1.5, marginTop: 5 },
  signatures: { flexDirection: 'row', gap: 16, marginTop: 24 },
  signatureBox: { width: '48%', borderTopWidth: 0.7, borderTopColor: '#9aa99f', paddingTop: 7 },
  signName: { fontSize: 9, color: '#53645a', marginBottom: 8 },
  signImage: { width: 150, height: 55, objectFit: 'contain' },
  footer: { position: 'absolute', bottom: 22, left: 38, right: 38, fontSize: 8, color: '#7b8980', textAlign: 'center' }
});

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { sb } = await requireProfile();
  const { data: lease } = await sb.from('leases')
    .select('*,tenants(full_name,phone,id_number),rooms(code,buildings(name,address,city))')
    .eq('id', params.id).maybeSingle();
  if (!lease) notFound();

  const building: any = Array.isArray((lease.rooms as any)?.buildings)
    ? (lease.rooms as any).buildings[0] : (lease.rooms as any)?.buildings;
  const tenant: any = lease.tenants;
  const room: any = lease.rooms;
  const contractNo = 'MF-' + lease.id.replace(/-/g, '').slice(0, 6).toUpperCase();
  const address = [building?.address, building?.city].filter(Boolean).join(', ') || 'Anuani haijawekwa';

  const doc = React.createElement(Document, {},
    React.createElement(Page, { size: 'A4', style: styles.page },
      React.createElement(View, { style: styles.header },
        React.createElement(Text, { style: styles.property }, building?.name || 'MakaziFlow'),
        React.createElement(Text, { style: styles.address }, address),
        React.createElement(Text, { style: styles.number }, 'Namba ya mkataba: ' + contractNo)
      ),
      React.createElement(Text, { style: styles.title }, 'MKATABA WA UPANGAJI'),
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'TAARIFA ZA MPANGAJI NA NYUMBA'),
        ...[
          ['Jina la mpangaji', tenant?.full_name || '—'],
          ['Namba ya kitambulisho', tenant?.id_number || '—'],
          ['Simu ya mpangaji', tenant?.phone || '—'],
          ['Chumba', room?.code || '—'],
          ['Jina la nyumba', building?.name || '—'],
          ['Anuani ya nyumba', address]
        ].map(([label, value]) => React.createElement(View, { style: styles.row, key: label },
          React.createElement(Text, { style: styles.label }, label),
          React.createElement(Text, { style: styles.value }, value)
        ))
      ),
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'MASHARTI YA UPANGAJI'),
        ...[
          ['Kodi ya mwezi', 'TSh ' + Number(lease.rent_amount).toLocaleString('en-US')],
          ['Amana', 'TSh ' + Number(lease.deposit_amount).toLocaleString('en-US')],
          ['Tarehe ya kuanza', String(lease.start_date)],
          ['Tarehe ya mwisho', String(lease.end_date)],
          ['Siku ya kulipa kodi', String(lease.billing_day)]
        ].map(([label, value]) => React.createElement(View, { style: styles.row, key: label },
          React.createElement(Text, { style: styles.label }, label),
          React.createElement(Text, { style: styles.value }, value)
        )),
        React.createElement(Text, { style: styles.terms }, lease.terms || 'Hakuna masharti ya ziada yaliyoainishwa.')
      ),
      React.createElement(View, { style: styles.signatures },
        React.createElement(View, { style: styles.signatureBox },
          React.createElement(Text, { style: styles.signName }, 'Saini ya mwenye nyumba'),
          lease.owner_signature ? React.createElement(ImageSafe, { src: lease.owner_signature }) : React.createElement(Text, {}, 'Bado hajasaini')
        ),
        React.createElement(View, { style: styles.signatureBox },
          React.createElement(Text, { style: styles.signName }, 'Saini ya mpangaji'),
          lease.tenant_signature ? React.createElement(ImageSafe, { src: lease.tenant_signature }) : React.createElement(Text, {}, 'Bado hajasaini')
        )
      ),
      React.createElement(Text, { style: styles.footer }, 'Imetengenezwa kupitia MakaziFlow • Hifadhi nakala hii kwa kumbukumbu zako')
    )
  );
  const pdf = await renderToBuffer(doc as any);
  return new Response(pdf as any, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="' + contractNo + '.pdf"',
      'Cache-Control': 'private, no-store'
    }
  });
}

function ImageSafe({ src }: { src: string }) {
  return React.createElement('img' as any, { src, style: styles.signImage });
}
