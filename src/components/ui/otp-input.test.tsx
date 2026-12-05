import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OtpInput } from './otp-input';

function Controlled() {
  const [value, setValue] = useState('');
  return <><OtpInput value={value} onChange={setValue} /><output aria-label="Code saisi">{value}</output></>;
}

describe('Alphanumeric OTP input', () => {
  it('accepts six letters and digits and normalizes lowercase typing', async () => {
    render(<Controlled />);
    const user = userEvent.setup();
    await user.keyboard('ab12c3');
    expect(screen.getByLabelText('Code saisi')).toHaveTextContent('AB12C3');
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
    expect(screen.getByLabelText('Caractère 1 sur 6')).toHaveAttribute('inputmode', 'text');
  });

  it('supports pasting a complete code with whitespace', async () => {
    render(<Controlled />);
    await userEvent.setup().paste(' ab 12 c3 ');
    expect(screen.getByLabelText('Code saisi')).toHaveTextContent('AB12C3');
    expect(screen.getByLabelText('Caractère 6 sur 6')).toHaveFocus();
  });

  it('rejects punctuation and non-ASCII input and limits pasted codes to six characters', async () => {
    render(<Controlled />);
    await userEvent.setup().paste('éß!ab12c3EXTRA');
    expect(screen.getByLabelText('Code saisi')).toHaveTextContent('AB12C3');
  });

  it('supports deleting a character and retyping', async () => {
    render(<Controlled />);
    const user = userEvent.setup();
    await user.paste('AB12C3');
    await user.keyboard('{Backspace}4');
    expect(screen.getByLabelText('Code saisi')).toHaveTextContent('AB12C4');
  });

  it('does not allow edits while verification is pending', async () => {
    const onChange = vi.fn();
    render(<OtpInput value="AB12C3" onChange={onChange} disabled />);
    for (const input of screen.getAllByRole('textbox')) expect(input).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });
});
