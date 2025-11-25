import { getTestCaseById, updateTestCase } from "@/api/testCase.api";
import EditTestCaseHeader from "@/components/TestCase/EditTestCaseHeader";
import TestCaseEditor from "@/components/TestCase/TestCaseEditor";
import { StepItemType, testAction, TestCaseData, UpdatedTestCaseData } from "@/types/testCase.types";
import { Box, Divider, Paper } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

export default function EditTestCase() {
    const { testCaseId } = useParams<{ testCaseId: string }>();
    const [testCaseData, setTestCaseData] = useState<TestCaseData>({} as TestCaseData);
    const stepData = useRef<testAction[]>([]);

    const handleStepDataUpdate = (updatedSteps: StepItemType[]) => {
        const extrcatedData = updatedSteps.map(step => ({
            actionId: step.id.split('_')[1],
            parameters: step.parameters
        }));
        stepData.current = extrcatedData;
    }

    const handleSaveEditedTestCase = async () => {
        const updatedTestCaseData: UpdatedTestCaseData = {
            testName: testCaseData.testName,
            actions: stepData.current,
        };
        const response = await updateTestCase(testCaseId!, updatedTestCaseData);
        if (response.status === 200 || response.status === 304) {
            toast.success("Test Case updated successfully.");
        } else {
            toast.error("Failed to update Test Case. Please try again later.");
        }
    }

    useEffect(() => {
        async function fetchTestCaseData() {
            if (testCaseId) {
                const response = await getTestCaseById(testCaseId);
                if (response.status === 200 || response.status === 304) {
                    setTestCaseData(response.data);
                }
                else {
                    toast.error("Failed to fetch test case data. Please try again later.");
                }
            } else {
                toast.error("Invalid Test Case ID.");
            }
        }
        fetchTestCaseData();
    }, [testCaseId]);



    return (
        <Paper sx={{height: '100%', p:1}} elevation={3}>
            <Box display={"flex"} alignItems={"start"} gap={1} flexDirection={"column"} >
                <EditTestCaseHeader testCaseName={testCaseData.testName} testCaseStatus={testCaseData.status} onSave={handleSaveEditedTestCase} testCaseId={testCaseId} />
                <Divider sx={{ width: "100%", border:"1px solid #cac6c6be"}} />
                <TestCaseEditor testActions={testCaseData.actions} onStepDataUpdate={handleStepDataUpdate} />
            </Box>
        </Paper>
    )
}
