import { Box, CircularProgress, Tooltip } from "@mui/material";
import { PlayCircleOutline } from "@mui/icons-material";

export interface StepNumberProps {
    /** 1-based step number shown in the gutter. */
    number: number;
    /** True only for the step currently being executed (driven by Editor's `runningStepId`). */
    isRunning: boolean;
    /** Runs this single step. Not reachable while the step is executing. */
    onRun: () => void;
    /** Result of the latest single-step run, only when it belongs to THIS step. */
    executionResult?: { success: boolean; error?: unknown } | null;
}

/**
 * The step gutter: normally the step number (swapped for a ▶ run button on row hover), and a
 * compact spinner while THIS step is executing.
 *
 * The running state is derived entirely from `isRunning` — the caller passes
 * `runningStepId === step.id`, so there is no second source of execution truth here and never
 * more than one spinner (the editor tracks a single running step id).
 *
 * The spinner deliberately occupies the same 20x20 slot as the number, so switching between the
 * two causes no layout shift. While running, neither `.step-text` nor `.play-icon` is rendered,
 * so the row's hover-swap CSS simply matches nothing and the run button can't be clicked mid-run.
 */
export default function StepNumber({ number, isRunning, onRun, executionResult }: StepNumberProps) {
    const title = isRunning
        ? "Running…"
        : executionResult
            ? (executionResult.success
                ? "Step passed"
                : `Step failed with error: ${JSON.stringify(executionResult.error)}`)
            : "Execute step";

    return (
        <Tooltip title={title} arrow>
            <Box className="step-number" sx={{ minWidth: 20, color: "#a5a5a5ff", fontSize: "13px", fontWeight: 500, pr: 1 }}>
                {isRunning ? (
                    <Box
                        aria-label="Step running"
                        role="status"
                        sx={{ width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                        <CircularProgress size={13} thickness={5} sx={{ color: "#1976d2" }} />
                    </Box>
                ) : (
                    <>
                        <span
                            className="step-text"
                            style={{
                                backgroundColor: "transparent",
                                borderRadius: "0px",
                                display: "revert-layer",
                                width: "20px",
                                height: "20px",
                                alignContent: "center",
                                flexDirection: "row",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            {number}.
                        </span>

                        <PlayCircleOutline
                            className="play-icon"
                            sx={{ fontSize: 16, color: "#1976d2", cursor: "pointer" }}
                            onClick={onRun}
                        />
                    </>
                )}
            </Box>
        </Tooltip>
    );
}
