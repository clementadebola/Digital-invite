'use client';

import styled from 'styled-components';
import Link from 'next/link';
import { motion } from 'framer-motion';

const NavWrapper = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5%;
  background: rgba(250, 250, 252, 0.75);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(226, 232, 240, 0.6);
  z-index: 100;
`;

const Logo = styled(Link)`
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  text-decoration: none;
  letter-spacing: -0.5px;

  span {
    color: #4f46e5;
  }
`;

const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`;

const NavLink = styled(Link)`
  color: #64748b;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  transition: color 0.2s ease;

  &:hover {
    color: #0f172a;
  }
`;

const PrimaryButton = styled(motion(Link))`
  background: #4f46e5;
  color: #ffffff;
  padding: 0.6rem 1.4rem;
  border-radius: 9999px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 4px 14px rgba(79, 70, 229, 0.3);
`;

export default function Navbar() {
  return (
    <NavWrapper>
      <Logo href="/">
        invita<span>.</span>
      </Logo>
      <NavActions>
        <NavLink href="#templates">Templates</NavLink>
        <NavLink href="#features">Features</NavLink>
        <PrimaryButton
          href="/editor"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          Create Invitation
        </PrimaryButton>
      </NavActions>
    </NavWrapper>
  );
}