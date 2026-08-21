import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StepNumber from '../StepNumber';

const spinner = () => document.querySelector('.MuiCircularProgress-root');

describe('StepNumber — active execution indicator', () => {
    it('pending step: shows the step number and the run button, no spinner', () => {
        render(<StepNumber number={13} isRunning={false} onRun={() => {}} />);

        expect(screen.getByText('13.')).toBeInTheDocument();
        expect(spinner()).toBeNull();
        expect(document.querySelector('.play-icon')).toBeInTheDocument();
    });

    it('running step: shows the spinner instead of the number', () => {
        render(<StepNumber number={13} isRunning onRun={() => {}} />);

        expect(spinner()).toBeInTheDocument();
        expect(screen.getByRole('status', { name: 'Step running' })).toBeInTheDocument();
        expect(screen.queryByText('13.')).toBeNull();
    });

    it('running step does not render the run button, so a step cannot be re-run mid-execution', () => {
        const onRun = vi.fn();
        render(<StepNumber number={4} isRunning onRun={onRun} />);

        expect(document.querySelector('.play-icon')).toBeNull();
        expect(onRun).not.toHaveBeenCalled();
    });

    it('completed step: number is restored and the spinner is gone', () => {
        const { rerender } = render(<StepNumber number={7} isRunning onRun={() => {}} />);
        expect(spinner()).toBeInTheDocument();

        rerender(<StepNumber number={7} isRunning={false} onRun={() => {}} executionResult={{ success: true }} />);

        expect(spinner()).toBeNull();
        expect(screen.getByText('7.')).toBeInTheDocument();
    });

    it('failed step: existing failure tooltip is preserved and no spinner remains', () => {
        render(
            <StepNumber
                number={9}
                isRunning={false}
                onRun={() => {}}
                executionResult={{ success: false, error: 'Element not found' }}
            />,
        );

        expect(spinner()).toBeNull();
        expect(screen.getByText('9.')).toBeInTheDocument();
        expect(screen.getByLabelText(/Step failed with error/)).toBeInTheDocument();
    });

    it('the run button still fires onRun when the step is not executing', async () => {
        const onRun = vi.fn();
        render(<StepNumber number={2} isRunning={false} onRun={onRun} />);

        await userEvent.click(document.querySelector('.play-icon') as Element);
        expect(onRun).toHaveBeenCalledTimes(1);
    });
});

describe('StepNumber — spinner follows the active step', () => {
    // Mirrors Editor's `runningStepId === step.id`: a single running id means exactly one
    // spinner across the whole list, and it moves as execution advances.
    function StepList({ runningStepId }: { runningStepId: string | null }) {
        const steps = [
            { id: 'a', number: 14 },
            { id: 'b', number: 15 },
            { id: 'c', number: 16 },
        ];
        return (
            <>
                {steps.map((s) => (
                    <StepNumber key={s.id} number={s.number} isRunning={runningStepId === s.id} onRun={() => {}} />
                ))}
            </>
        );
    }

    it('moves the spinner from step A to step B and never shows two at once', () => {
        const { rerender } = render(<StepList runningStepId="a" />);

        expect(document.querySelectorAll('.MuiCircularProgress-root')).toHaveLength(1);
        expect(screen.queryByText('14.')).toBeNull();      // A is running
        expect(screen.getByText('15.')).toBeInTheDocument();

        rerender(<StepList runningStepId="b" />);

        expect(document.querySelectorAll('.MuiCircularProgress-root')).toHaveLength(1);
        expect(screen.getByText('14.')).toBeInTheDocument(); // A restored
        expect(screen.queryByText('15.')).toBeNull();        // B now running
    });

    it('execution finished/cancelled (runningStepId cleared): every number is restored, no spinner', () => {
        const { rerender } = render(<StepList runningStepId="b" />);
        expect(document.querySelectorAll('.MuiCircularProgress-root')).toHaveLength(1);

        rerender(<StepList runningStepId={null} />);

        expect(document.querySelectorAll('.MuiCircularProgress-root')).toHaveLength(0);
        expect(screen.getByText('14.')).toBeInTheDocument();
        expect(screen.getByText('15.')).toBeInTheDocument();
        expect(screen.getByText('16.')).toBeInTheDocument();
    });
});
