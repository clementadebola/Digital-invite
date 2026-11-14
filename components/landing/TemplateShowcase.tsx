'use client';

import styled from 'styled-components';
import { motion } from 'framer-motion';

const ShowcaseWrapper = styled.section`
  padding: 80px 5%;
  max-width: 1280px;
  margin: 0 auto;
`;

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: 60px;
  h2 {
    font-size: 2.2rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #0f172a;
  }
  p {
    color: #64748b;
    margin-top: 10px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 2rem;
`;

const TemplateCard = styled(motion.div)`
  background: #ffffff;
  border-radius: 24px;
  border: 1px solid rgba(226, 232, 240, 0.8);
  padding: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);
  cursor: pointer;
  overflow: hidden;
  position: relative;
`;

const MockVisual = styled.div<{ $gradient: string }>`
  height: 380px;
  border-radius: 16px;
  background: ${(props) => props.$gradient};
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  color: #ffffff;
  text-align: center;
  box-shadow: inset 0 0 100px rgba(0, 0, 0, 0.15);
`;

const CategoryBadge = styled.span`
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 1rem;
`;

const CardTitle = styled.h3`
  font-size: 1.8rem;
  font-family: serif;
  margin-bottom: 0.5rem;
`;

const CardDetail = styled.p`
  font-size: 0.85rem;
  opacity: 0.85;
`;

const CardFooter = styled.div`
  margin-top: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  h4 {
    font-size: 1rem;
    color: #0f172a;
    font-weight: 600;
  }
  span {
    font-size: 0.85rem;
    color: #4f46e5;
    font-weight: 600;
  }
`;

const TEMPLATES = [
  {
    id: 1,
    title: 'Minimal Luxe',
    category: 'Wedding',
    styleName: 'Monochrome Grace',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    hosts: 'Victoria & Gabriel',
    date: 'OCTOBER 24, 2027',
  },
  {
    id: 2,
    title: 'Neon Horizon',
    category: 'Gala / Party',
    styleName: 'Cyber Velvet',
    gradient: 'linear-gradient(135deg, #4c1d95 0%, #701a75 100%)',
    hosts: 'The Annual Tech Soirée',
    date: 'DECEMBER 12, 2026',
  },
  {
    id: 3,
    title: 'Earthy Botanical',
    category: 'Dinner Party',
    styleName: 'Warm Linen',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
    hosts: 'Sarah’s 30th Birthday',
    date: 'AUGUST 15, 2027',
  },
];

export default function TemplateShowcase() {
  return (
    <ShowcaseWrapper id="templates">
      <SectionHeader>
        <h2>Curated Masterpieces</h2>
        <p>Pick a pre-designed baseline or construct yours from scratch.</p>
      </SectionHeader>

      <Grid>
        {TEMPLATES.map((tmpl, idx) => (
          <TemplateCard
            key={tmpl.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: idx * 0.15 }}
            whileHover={{ y: -8 }}
          >
            <MockVisual $gradient={tmpl.gradient}>
              <CategoryBadge>{tmpl.category}</CategoryBadge>
              <CardTitle>{tmpl.hosts}</CardTitle>
              <CardDetail>{tmpl.date}</CardDetail>
            </MockVisual>
            <CardFooter>
              <h4>{tmpl.title}</h4>
              <span>Customize →</span>
            </CardFooter>
          </TemplateCard>
        ))}
      </Grid>
    </ShowcaseWrapper>
  );
}