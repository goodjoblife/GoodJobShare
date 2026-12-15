import { RefObject } from 'react';

export type OrderedInput = {
  isEmpty: boolean;
  // Only text inputs carry a ref; the others stop the search without focusing.
  ref?: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
};

/**
 * `inputs` are a question's inputs in fill-in order. Once the input at `index`
 * is done, moves on to the next empty input and focuses it if it is a text
 * input. Pass -1 to start from the first input.
 */
const focusNextEmptyInput = (inputs: OrderedInput[], index: number): void => {
  const next = inputs.slice(index + 1).find(input => input.isEmpty);
  if (next && next.ref && next.ref.current) next.ref.current.focus();
};

export default focusNextEmptyInput;
