import { Body, Button, Container, Head, Html, Preview, Section, Text } from '@react-email/components';
import { occasion } from '@/lib/share-client';

type Props = {
  guestName: string;
  hosts: string;
  title: string;
  dateLabel: string;
  venue: string;
  link: string;
  unsubscribeUrl: string;
  note?: string;
};

export default function InviteEmail({ guestName, hosts, title, dateLabel, venue, link, unsubscribeUrl, note }: Props) {
  return (
    <Html>
      <Head />
      <Preview>{`You're invited: ${occasion(hosts, title)}`}</Preview>
      <Body style={{ background: '#f7f4ee', fontFamily: 'Georgia, serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ background: '#fff', borderRadius: 12, padding: 32, maxWidth: 480 }}>
          <Text style={{ fontSize: 13, letterSpacing: 2, color: '#777' }}>YOU ARE INVITED</Text>
          <Text style={{ fontSize: 28, margin: '4px 0 16px' }}>{hosts}</Text>
          <Text style={{ fontSize: 16 }}>Dear {guestName},</Text>
          <Text style={{ fontSize: 16 }}>{title}</Text>
          <Text style={{ fontSize: 15, color: '#444' }}>
            {dateLabel}
            {venue ? ` · ${venue}` : ''}
          </Text>
          {note ? <Text style={{ fontSize: 15, color: '#444' }}>{note}</Text> : null}
          <Section style={{ margin: '24px 0' }}>
            <Button href={link} style={{ background: '#2b2433', color: '#fff', padding: '12px 22px', borderRadius: 8 }}>
              Open invitation &amp; RSVP
            </Button>
          </Section>
          <Text style={{ fontSize: 12, color: '#999' }}>
            Don&apos;t want these emails? <a href={unsubscribeUrl}>Unsubscribe</a>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
