import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { NavigatorButton } from './NavigatorBlock';

describe('NavigatorButton', () => {
  describe('on touch end', () => {
    const renderButton = (onClick: () => void): HTMLElement => {
      render(<NavigatorButton onClick={onClick}>下一題</NavigatorButton>);
      const button = screen.getByText('下一題');
      button.getBoundingClientRect = (): DOMRect =>
        ({ left: 0, right: 80, top: 0, bottom: 40 } as DOMRect);
      return button;
    };

    it('clicks right away, because iOS can drop the click after the keyboard is dismissed', () => {
      const onClick = jest.fn();
      const button = renderButton(onClick);

      const notCanceled = fireEvent.touchEnd(button, {
        changedTouches: [{ clientX: 40, clientY: 20 }],
      });

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(notCanceled).toBe(false);
    });

    it('does not click when the finger is lifted outside the button', () => {
      const onClick = jest.fn();
      const button = renderButton(onClick);

      const notCanceled = fireEvent.touchEnd(button, {
        changedTouches: [{ clientX: 200, clientY: 20 }],
      });

      expect(onClick).not.toHaveBeenCalled();
      expect(notCanceled).toBe(true);
    });
  });

  it('prevents mouse down from moving focus and still responds to the click', () => {
    const onClick = jest.fn();
    render(
      <>
        <input type="text" />
        <NavigatorButton onClick={onClick}>下一題</NavigatorButton>
      </>,
    );
    const input = screen.getByRole('textbox');
    const button = screen.getByRole('button', { name: '下一題' });
    input.focus();

    expect(fireEvent.mouseDown(button)).toBe(false);
    expect(document.activeElement).toBe(input);
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
