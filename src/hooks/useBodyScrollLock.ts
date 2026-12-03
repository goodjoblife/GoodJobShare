import { useEffect } from 'react';

type BodyStyle = Pick<
  CSSStyleDeclaration,
  'position' | 'top' | 'left' | 'right' | 'width' | 'overflow'
>;

let lockCount = 0;
let scrollY = 0;
let savedStyle: BodyStyle | null = null;

const lock = (): void => {
  lockCount += 1;
  if (lockCount > 1) return;

  const { body } = document;
  scrollY = window.pageYOffset;
  savedStyle = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
  };

  // iOS Safari keeps scrolling the page behind a fixed overlay unless the body
  // itself is taken out of the scroll flow, so pin it at its current offset.
  body.style.position = 'fixed';
  body.style.top = `${-scrollY}px`;
  body.style.left = '0';
  body.style.right = '0';
  body.style.width = '100%';
  body.style.overflow = 'hidden';
};

const unlock = (): void => {
  if (lockCount === 0) return;

  lockCount -= 1;
  if (lockCount > 0 || savedStyle === null) return;

  Object.assign(document.body.style, savedStyle);
  savedStyle = null;
  if (scrollY > 0) {
    window.scrollTo(0, scrollY);
  }
};

const useBodyScrollLock = (isLocked: boolean): void => {
  useEffect(() => {
    if (!isLocked) return undefined;

    lock();
    return unlock;
  }, [isLocked]);
};

export default useBodyScrollLock;
