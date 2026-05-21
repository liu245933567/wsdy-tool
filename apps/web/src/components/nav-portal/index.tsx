import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * 在顶部导航栏中插入
 * @param param0
 * @returns
 */
export const NavPortal = ({ children }: { children: React.ReactNode }) => {
  const [container, setContainer] = useState<HTMLElement>();

  useEffect(() => {
    const element = document.getElementById('out-nav');
    if (element) setContainer(element);
  }, []);

  return container ? createPortal(children, container) : null;
};

export const NavSubPortal = ({ children }: { children: React.ReactNode }) => {
  const [container, setContainer] = useState<HTMLElement>();

  useEffect(() => {
    const element = document.getElementById('out-nav-sub');
    if (element) setContainer(element);
  }, []);

  return container ? createPortal(children, container) : null;
};
