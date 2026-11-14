'use client';

import styled from 'styled-components';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Sparkles } from 'lucide-react';
import type { TemplateConfig } from '@/lib/types';

const Invitation = styled(motion.div)<{ $bg: string }>`
  position: relative; isolation: isolate; width: 100%; min-height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; padding: 34px 24px; background: radial-gradient(ellipse at 50% 0%, rgba(255,255,255,.14), transparent 46%), ${(p) => p.$bg}; color: #fff; text-align: center;
  &::before { content: ''; position: absolute; z-index: -1; inset: 12px; border: 1px solid rgba(255,255,255,.2); }
  &::after { content: ''; position: absolute; z-index: -1; width: 150px; height: 150px; right: -78px; bottom: -72px; border: 1px solid rgba(255,255,255,.14); border-radius: 50%; box-shadow: 0 0 0 19px rgba(255,255,255,.04), 0 0 0 39px rgba(255,255,255,.03); }
`;
const Eyebrow = styled.p<{ $color: string }>`margin: 0; color: ${(p) => p.$color}; font-size: .52rem; font-weight: 700; letter-spacing: .24em; text-transform: uppercase;`;
const Ornament = styled.div<{ $color: string }>`display: flex; align-items: center; gap: 8px; width: 76px; margin: 20px auto; color: ${(p) => p.$color}; opacity: .68; &::before,&::after { content: ''; flex: 1; border-top: 1px solid currentColor; } svg { flex: 0 0 auto; }`;
const Names = styled(motion.h1)<{ $font: string; $color: string }>`max-width: 100%; margin: 0; color: ${(p) => p.$color}; font-family: ${(p) => p.$font}; font-size: clamp(1.9rem, 7vw, 3.2rem); font-weight: 500; letter-spacing: -.055em; line-height: 1.03;`;
const DateLine = styled.p<{ $color: string }>`margin: 0; color: ${(p) => p.$color}; font-family: Georgia,serif; font-size: .96rem; letter-spacing: .04em;`;
const Detail = styled.p`display: flex; align-items: center; justify-content: center; gap: 7px; margin: 8px 0; color: rgba(255,255,255,.76); font-size: .68rem; line-height: 1.5; svg { flex: 0 0 auto; opacity: .8; }`;
const Reply = styled(motion.button)<{ $color: string }>`display: inline-flex; align-items: center; gap: 7px; margin-top: 23px; padding: 11px 17px; border: 1px solid ${(p) => p.$color}; border-radius: 99px; background: transparent; color: ${(p) => p.$color}; font-size: .56rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; cursor: pointer; transition: background .2s,color .2s; &:hover { background: ${(p) => p.$color}; color: #352b35; }`;

export default function ElegantWedding({ config }: { config: TemplateConfig }) {
  const { theme, content, animation } = config;
  const dateLabel = content.eventDate
    ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${content.eventDate}T12:00:00Z`))
    : 'Date to be announced';

  return <Invitation $bg={theme.backgroundColor}>
    <Eyebrow $color={theme.primaryColor}>{content.title}</Eyebrow>
    <Ornament $color={theme.primaryColor}><Sparkles size={12} /></Ornament>
    <Names $font={theme.fontFamily} $color={theme.primaryColor} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: animation.duration }}>{content.hosts}</Names>
    <Ornament $color={theme.primaryColor}><Sparkles size={10} /></Ornament>
    <DateLine $color={theme.primaryColor}>{dateLabel}{config.content.eventTime ? ` · ${config.content.eventTime}` : ''}</DateLine>
    <Detail><CalendarDays size={12} /> A celebration with the people we love</Detail>
    <Detail><MapPin size={12} /> {content.venue}{content.address ? ` · ${content.address}` : ''}</Detail>
    <Reply $color={theme.primaryColor} whileHover={{ scale: 1.035 }} whileTap={{ scale: .97 }}><Sparkles size={12} /> Kindly reply</Reply>
  </Invitation>;
}