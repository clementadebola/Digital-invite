'use client';

import styled from 'styled-components';
import { motion } from 'framer-motion';
import Link from 'next/link';

const HeroContainer = styled.section`
  position: relative;
  min-height: 90vh;
  padding: 160px 20px 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: radial-gradient(
    60% 50% at 50% 0%,
    rgba(238, 242, 255, 0.8) 0%,
    rgba(250, 250, 252, 0) 100%
  );
  overflow: hidden;
`;

const Badge = styled(motion.div)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(238, 242, 255, 0.9);
  border: 1px solid rgba(79, 70, 229, 0.2);
  color: #4f46e5;
  padding: 0.4rem 1rem;
  border-radius: 9999px;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
`;

const Title = styled(motion.h1)`
  font-size: clamp(2.5rem, 5vw, 4.2rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: #0f172a;
  max-width: 820px;

  span {
    background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
`;

const Subtitle = styled(motion.p)`
  font-size: 1.2rem;
  color: #64748b;
  max-width: 600px;
  margin: 1.5rem 0 2.5rem;
  line-height: 1.6;
`;

const ButtonGroup = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const MainCTA = styled(motion(Link))`
  background: #0f172a;
  color: #ffffff;
  padding: 1rem 2.2rem;
  border-radius: 9999px;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.15);
`;

const SecondaryCTA = styled(motion(Link))`
  background: #ffffff;
  color: #0f172a;
  padding: 1rem 2.2rem;
  border-radius: 9999px;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid #e2e8f0;
`;

export default function HeroSection() {
  return (
    <HeroContainer>
      <Badge
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Interactive animated digital invitations
      </Badge>

      <Title
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        Celebrations start long before the event. <span>Make it unforgettable.</span>
      </Title>

      <Subtitle
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        Craft beautifully animated invitation websites, track instant RSVPs, and delight guests across email, SMS, and WhatsApp.
      </Subtitle>

      <ButtonGroup
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <MainCTA
          href="/editor"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Design Yours Now — It’s Free
        </MainCTA>
        <SecondaryCTA
          href="#templates"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Explore Showcase
        </SecondaryCTA>
      </ButtonGroup>
    </HeroContainer>
  );
}
